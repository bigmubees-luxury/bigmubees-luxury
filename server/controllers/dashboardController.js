
const Payment = require("../models/Payment");
const Member = require("../models/Member");
const Programme = require("../models/Programme");
const Contribution = require("../models/Contribution");

// MEMBER DASHBOARD
exports.getMemberDashboard = async (req, res) => {
    try {
        const member = await Member.findById(req.user.id)
            .select("-password")
            .populate("selectedPlan");

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Member not found."
            });
        }

        // APPROVED PAYMENTS
        const approvedPayments = await Payment.find({
            member: member._id,
            status: "approved"
        }).sort({ createdAt: -1 });

        // PENDING PAYMENTS
        const pendingPayments = await Payment.countDocuments({
            member: member._id,
            status: "pending"
        });

        // TOTAL CONFIRMED SAVINGS
        const totalSavings = approvedPayments.reduce(
            (total, payment) => total + payment.amount,
            0
        );

        // WEEKLY CONTRIBUTION SCHEDULE
        const contributions = await Contribution.find({
            member: member._id
        }).sort({ weekNumber: 1 });

        const approvedWeeks = contributions.filter(
            contribution => contribution.status === "approved"
        ).length;

        // NEXT PAYMENT
        const nextContribution = await Contribution.findOne({
            member: member._id,
            status: { $in: ["due", "overdue", "upcoming"] }
        }).sort({ weekNumber: 1 });

        // PAYMENT HISTORY
        const paymentHistory = await Payment.find({
            member: member._id
        })
            .populate("plan", "name weeklyAmount")
            .sort({ createdAt: -1 });

        // PROGRAMME SETTINGS
        const programme = await Programme.findOne();

        res.json({
            success: true,

            dashboard: {
                member: member.fullName,

                selectedPlan: member.selectedPlan,

                totalSavings,

                weeklyAmount: member.selectedPlan
                    ? member.selectedPlan.weeklyAmount
                    : 0,

                approvedWeeks,

                totalWeeks: 28,

                pendingPayments,

                nextContribution,

                paymentHistory,

                contributions,

                programme
            }
        });

    } catch (error) {
        console.error("Dashboard error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to load member dashboard."
        });
    }
};
