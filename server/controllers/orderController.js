const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");
const Payment = require("../models/Payment");
const Member = require("../models/Member");
const Contribution = require("../models/Contribution");
const cloudinary = require("../config/cloudinary");
const { Readable } = require("stream");

// UPLOAD ORDER PAYMENT RECEIPT
const uploadReceipt = (file) => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: "bigmubees-luxury/order-payments",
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

// CREATE PERSONAL-MONEY ORDER
exports.createOrder = async (req, res) => {
    try {
        const { items, deliveryName, deliveryPhone, deliveryAddress } = req.body;

        if (
            !deliveryName?.trim() ||
            !deliveryPhone?.trim() ||
            !deliveryAddress?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide your delivery name, phone number and address."
            });
        }

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please select at least one product."
            });
        }

        const orderItems = [];
        let totalAmount = 0;

        for (const item of items) {
            const quantity = Number(item.quantity);

            if (!Number.isInteger(quantity) || quantity < 1) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product quantity."
                });
            }

            const product = await Product.findOne({
                _id: item.productId,
                isAvailable: true
            });

            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: "A selected product is unavailable."
                });
            }

            orderItems.push({
                product: product._id,
                productName: product.name,
                quantity,
                price: product.price
            });

            totalAmount += product.price * quantity;
        }

        const order = await Order.create({
            member: req.user.id,
            items: orderItems,
            totalAmount,
            deliveryName: deliveryName.trim(),
            deliveryPhone: deliveryPhone.trim(),
            deliveryAddress: deliveryAddress.trim(),
            paymentMethod: "personal_money",
            paymentStatus: "unpaid",
            orderStatus: "pending"
        });

        res.status(201).json({
            success: true,
            message: "Order created successfully. Please upload your payment evidence.",
            order
        });

    } catch (error) {
        console.error("Create order error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to create order."
        });
    }
};

// UPLOAD ORDER PAYMENT EVIDENCE
exports.submitOrderPayment = async (req, res) => {
    try {
        const order = await Order.findOne({
            _id: req.params.orderId,
            member: req.user.id,
            paymentMethod: "personal_money"
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload your payment evidence."
            });
        }

        if (order.paymentStatus === "approved") {
            return res.status(400).json({
                success: false,
                message: "This order has already been paid."
            });
        }

        if (order.paymentStatus === "pending") {
            return res.status(400).json({
                success: false,
                message: "Your payment evidence is already awaiting review."
            });
        }

        const uploadedFile = await uploadReceipt(req.file);

        order.paymentEvidence = uploadedFile.secure_url;
        order.paymentStatus = "pending";
        order.orderStatus = "pending";

        await order.save();

        res.json({
            success: true,
            message: "Order payment evidence submitted for review.",
            order
        });

    } catch (error) {
        console.error("Order payment submission error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to submit order payment evidence."
        });
    }
};


// GET MEMBER REDEMPTION BALANCE
exports.getRedemptionBalance = async (req, res) => {
    try {
        const member = await Member.findById(req.user.id);

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Member not found."
            });
        }

        const contributions = await Contribution.find({
            member: member._id
        });

        const completedWeeks = new Set(
            contributions
                .filter(item => item.status === "approved")
                .map(item => item.weekNumber)
        );

        const eligible =
            contributions.length === 28 &&
            completedWeeks.size === 28 &&
            Array.from({ length: 28 }, (_, i) => i + 1)
                .every(week => completedWeeks.has(week));

        const approvedPayments = await Payment.find({
            member: member._id,
            status: "approved"
        });

        const totalSavings = approvedPayments.reduce(
            (total, payment) => total + payment.amount,
            0
        );

        const availableSavings = Math.max(
            0,
            totalSavings - Number(member.redeemedSavings || 0)
        );

        res.json({
            success: true,
            eligible,
            completedWeeks: completedWeeks.size,
            totalSavings,
            redeemedSavings: member.redeemedSavings || 0,
            availableSavings
        });

    } catch (error) {
        console.error("Redemption balance error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve redemption balance."
        });
    }
};

// CREATE SAVINGS REDEMPTION ORDER
exports.createRedemptionOrder = async (req, res) => {
    try {
        const {
            items,
            deliveryName,
            deliveryPhone,
            deliveryAddress
        } = req.body;

        if (
            !deliveryName?.trim() ||
            !deliveryPhone?.trim() ||
            !deliveryAddress?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide your delivery details."
            });
        }

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please select at least one product."
            });
        }

        const member = await Member.findById(req.user.id);

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Member not found."
            });
        }

        const contributions = await Contribution.find({
            member: member._id
        });

        const completedWeeks = new Set(
            contributions
                .filter(item => item.status === "approved")
                .map(item => item.weekNumber)
        );

        const eligible =
            contributions.length === 28 &&
            completedWeeks.size === 28 &&
            Array.from({ length: 28 }, (_, i) => i + 1)
                .every(week => completedWeeks.has(week));

        if (!eligible) {
            return res.status(403).json({
                success: false,
                message: "You must complete all 28 approved contribution weeks before redeeming your savings."
            });
        }

        const existingPendingOrder = await Order.findOne({
            member: member._id,
            paymentMethod: "savings_redemption",
            paymentStatus: "pending"
        });

        if (existingPendingOrder) {
            return res.status(409).json({
                success: false,
                message: "You already have a pending savings redemption request."
            });
        }

        const approvedPayments = await Payment.find({
            member: member._id,
            status: "approved"
        });

        const totalSavings = approvedPayments.reduce(
            (total, payment) => total + payment.amount,
            0
        );

        const availableSavings = Math.max(
            0,
            totalSavings - Number(member.redeemedSavings || 0)
        );

        const orderItems = [];
        let totalAmount = 0;

        for (const item of items) {
            const quantity = Number(item.quantity);

            if (!Number.isInteger(quantity) || quantity < 1) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product quantity."
                });
            }

            const product = await Product.findOne({
                _id: item.productId,
                isAvailable: true
            });

            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: "A selected product is unavailable."
                });
            }

            orderItems.push({
                product: product._id,
                productName: product.name,
                quantity,
                price: product.price
            });

            totalAmount += product.price * quantity;
        }

        if (totalAmount > availableSavings) {
            return res.status(400).json({
                success: false,
                message: "The selected products exceed your available savings."
            });
        }

        const order = await Order.create({
            member: member._id,
            items: orderItems,
            totalAmount,
            deliveryName: deliveryName.trim(),
            deliveryPhone: deliveryPhone.trim(),
            deliveryAddress: deliveryAddress.trim(),
            paymentMethod: "savings_redemption",
            paymentStatus: "pending",
            orderStatus: "pending"
        });

        res.status(201).json({
            success: true,
            message: "Savings redemption request submitted for admin approval.",
            order
        });

    } catch (error) {
        console.error("Redemption order error:", error.message);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "You already have a pending savings redemption request. Please wait for admin review."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to submit savings redemption request."
        });
    }
};

// GET MEMBER ORDERS
exports.getMemberOrders = async (req, res) => {
    try {
        const orders = await Order.find({
            member: req.user.id
        }).sort({ createdAt: -1 });

        res.json({
            success: true,
            orders
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to retrieve your orders."
        });
    }
};

// GET ALL ORDERS FOR ADMIN
exports.getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate("member", "fullName email phone")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            orders
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to retrieve orders."
        });
    }
};

// ADMIN REVIEWS ORDER PAYMENT
exports.reviewOrderPayment = async (req, res) => {
    const { status, adminNote } = req.body;

    if (!["approved", "rejected"].includes(status)) {
        return res.status(400).json({
            success: false,
            message: "Invalid payment decision."
        });
    }

    const session = await require("mongoose").startSession();

    try {
        let reviewedOrder;

        await session.withTransaction(async () => {
            const order = await Order.findById(req.params.orderId)
                .session(session);

            if (!order) {
                const error = new Error("Order not found.");
                error.statusCode = 404;
                throw error;
            }

            if (order.paymentStatus !== "pending") {
                const error = new Error(
                    "This order has already been reviewed."
                );
                error.statusCode = 400;
                throw error;
            }

            if (order.paymentMethod === "savings_redemption" && status === "approved") {
                const contributions = await Contribution.find({
                    member: order.member
                }).session(session);

                const approvedWeeks = new Set(
                    contributions
                        .filter(item => item.status === "approved")
                        .map(item => item.weekNumber)
                );

                const eligible =
                    contributions.length === 28 &&
                    approvedWeeks.size === 28 &&
                    Array.from({ length: 28 }, (_, i) => i + 1)
                        .every(week => approvedWeeks.has(week));

                if (!eligible) {
                    const error = new Error(
                        "Member is not eligible. All 28 contribution weeks must be approved."
                    );
                    error.statusCode = 400;
                    throw error;
                }

                const approvedPayments = await Payment.find({
                    member: order.member,
                    status: "approved"
                }).session(session);

                const totalSavings = approvedPayments.reduce(
                    (total, payment) => total + payment.amount,
                    0
                );

                const memberUpdate = await Member.updateOne(
                    {
                        _id: order.member,
                        $expr: {
                            $lte: [
                                {
                                    $add: [
                                        { $ifNull: ["$redeemedSavings", 0] },
                                        order.totalAmount
                                    ]
                                },
                                totalSavings
                            ]
                        }
                    },
                    {
                        $inc: {
                            redeemedSavings: order.totalAmount
                        }
                    },
                    { session }
                );

                if (memberUpdate.modifiedCount !== 1) {
                    const error = new Error(
                        "Insufficient available savings for this redemption."
                    );
                    error.statusCode = 400;
                    throw error;
                }
            }

            order.paymentStatus = status;
            order.adminNote = adminNote || "";
            order.orderStatus = status === "approved" ? "confirmed" : "cancelled";

            await order.save({ session });

            reviewedOrder = order;
        });

        res.json({
            success: true,
            message: status === "approved"
                ? "Order approved successfully."
                : "Order rejected successfully. No savings were deducted.",
            order: reviewedOrder
        });

    } catch (error) {
        console.error("Order review error:", error.message);

        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Unable to review order."
        });

    } finally {
        await session.endSession();
    }
};
// ADMIN UPDATES ORDER STATUS
exports.updateOrderStatus = async (req, res) => {
    try {
        const allowedStatuses = [
            "confirmed",
            "processing",
            "delivered",
            "cancelled"
        ];

        const { orderStatus } = req.body;

        if (!allowedStatuses.includes(orderStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status."
            });
        }

        const order = await Order.findById(req.params.orderId);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        if (order.paymentStatus !== "approved" && orderStatus !== "cancelled") {
            return res.status(400).json({
                success: false,
                message: "Only paid orders can be processed."
            });
        }

        order.orderStatus = orderStatus;
        await order.save();

        res.json({
            success: true,
            message: "Order status updated successfully.",
            order
        });

    } catch (error) {
        console.error("Order status update error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to update order status."
        });
    }
};








