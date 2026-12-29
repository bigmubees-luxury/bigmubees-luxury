const Payment = require("../models/Payment");
const Member = require("../models/Member");
const Plan = require("../models/Plan");
const Contribution = require("../models/Contribution");
const cloudinary = require("../config/cloudinary");
const { Readable } = require("stream");
const generateContributionSchedule = require("../utils/contributionSchedule");

// UPLOAD FILE TO CLOUDINARY
const uploadToCloudinary = (file) => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: "bigmubees-luxury/payment-evidence",
                resource_type: "auto"
            },
            (error, result) => {
                if (error) return reject(error);
                resolve(result);
            }
        );

        Readable.from(file.buffer).pipe(uploadStream);
    });
};

// SUBMIT PAYMENT
exports.submitPayment = async (req, res) => {
    try {
        const { amount, paymentType = "weekly" } = req.body;
        const numericAmount = Number(amount);

        if (!["weekly", "extra"].includes(paymentType)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment type."
            });
        }

        if (!Number.isFinite(numericAmount) || numericAmount < 1) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid payment amount."
            });
        }

        const member = await Member.findById(req.user.id)
            .populate("selectedPlan");

        if (!member || !member.selectedPlan) {
            return res.status(400).json({
                success: false,
                message: "Please select a savings plan first."
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload your payment evidence."
            });
        }

        const existingSchedule = await Contribution.findOne({
            member: member._id
        });

        if (paymentType === "extra" && !existingSchedule) {
            return res.status(400).json({
                success: false,
                message: "Please complete your first weekly contribution before making extra savings."
            });
        }

        if (
            paymentType === "weekly" &&
            numericAmount !== member.selectedPlan.weeklyAmount
        ) {
            return res.status(400).json({
                success: false,
                message: "Payment must match your selected weekly plan."
            });
        }

        let contribution = null;

        if (paymentType === "weekly") {
            contribution = await Contribution.findOne({
                member: member._id,
                status: { $in: ["due", "overdue"] }
            }).sort({ weekNumber: 1 });

            if (!contribution && existingSchedule) {
                return res.status(400).json({
                    success: false,
                    message: "No weekly payment is currently due."
                });
            }
        }

        const pendingPayment = await Payment.findOne({
            member: member._id,
            status: "pending"
        });

        if (pendingPayment) {
            return res.status(400).json({
                success: false,
                message: "You already have a payment awaiting review."
            });
        }

        const uploadedFile = await uploadToCloudinary(req.file);

        const payment = await Payment.create({
            member: member._id,
            plan: member.selectedPlan._id,
            amount: numericAmount,
            paymentType,
            evidence: uploadedFile.secure_url,
            contribution: contribution ? contribution._id : null
        });

        if (contribution) {
            contribution.status = "pending";
            contribution.payment = payment._id;
            await contribution.save();
        }

        res.status(201).json({
            success: true,
            message: "Payment evidence submitted for review.",
            payment
        });

    } catch (error) {
        console.error("Payment submission error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to submit payment."
        });
    }
};

// MEMBER PAYMENT HISTORY
exports.getMemberPayments = async (req, res) => {
    try {
        const payments = await Payment.find({
            member: req.user.id
        })
            .populate("plan", "name weeklyAmount")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            payments
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to retrieve payment history."
        });
    }
};

// GET ALL PENDING PAYMENTS
exports.getPendingPayments = async (req, res) => {
    try {
        const payments = await Payment.find({
            status: "pending"
        })
            .populate("member", "fullName email phone")
            .populate("plan", "name weeklyAmount")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            payments
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to retrieve pending payments."
        });
    }
};

// APPROVE OR REJECT PAYMENT
exports.reviewPayment = async (req, res) => {
    try {
        const { status, adminNote } = req.body;

        if (!["approved", "rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment decision."
            });
        }

        const payment = await Payment.findOne({
            _id: req.params.paymentId,
            status: "pending"
        });

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: "Payment not found or already reviewed."
            });
        }

        if (status === "approved") {
            const member = await Member.findById(payment.member);

            if (!member) {
                return res.status(404).json({
                    success: false,
                    message: "Member not found."
                });
            }

            // EXTRA SAVINGS: APPROVE WITHOUT CHANGING WEEKLY SCHEDULE
            if (payment.paymentType !== "extra") {
                const existingSchedule = await Contribution.findOne({
                    member: member._id
                });

                if (!existingSchedule) {
                    const plan = await Plan.findById(payment.plan);

                    if (!plan) {
                        return res.status(404).json({
                            success: false,
                            message: "Payment plan not found."
                        });
                    }

                    await generateContributionSchedule(
                        member._id,
                        plan,
                        new Date()
                    );

                    const firstContribution = await Contribution.findOne({
                        member: member._id,
                        weekNumber: 1
                    });

                    firstContribution.status = "approved";
                    firstContribution.payment = payment._id;
                    firstContribution.approvedAt = new Date();

                    await firstContribution.save();

                } else {
                    const contribution = await Contribution.findOne({
                        member: member._id,
                        status: "pending",
                        payment: payment._id
                    });

                    if (!contribution) {
                        return res.status(400).json({
                            success: false,
                            message: "No matching weekly contribution was found."
                        });
                    }

                    contribution.status = "approved";
                    contribution.approvedAt = new Date();

                    await contribution.save();

                    const nextContribution = await Contribution.findOne({
                        member: member._id,
                        weekNumber: contribution.weekNumber + 1,
                        status: "upcoming"
                    });

                    if (nextContribution) {
                        nextContribution.status = "due";
                        await nextContribution.save();
                    }
                }
            }

        } else {
            const contribution = await Contribution.findOne({
                payment: payment._id
            });

            if (contribution) {
                contribution.status = "due";
                contribution.payment = null;
                await contribution.save();
            }
        }

        payment.status = status;
        payment.adminNote = adminNote || "";
        await payment.save();

        res.json({
            success: true,
            message: `Payment ${status} successfully.`,
            payment
        });

    } catch (error) {
        console.error("Payment review error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to review payment."
        });
    }
};
