const Member = require("../models/Member");
const Payment = require("../models/Payment");

// ADMIN DASHBOARD
exports.getAdminDashboard = async (req, res) => {
    try {
        const totalMembers = await Member.countDocuments();

        const pendingPayments = await Payment.countDocuments({
            status: "pending"
        });

        const approvedPayments = await Payment.find({
            status: "approved"
        });

        const rejectedPayments = await Payment.countDocuments({
            status: "rejected"
        });

        const totalSavings = approvedPayments.reduce(
            (total, payment) => total + payment.amount,
            0
        );

        const recentPayments = await Payment.find()
            .populate("member", "fullName email phone")
            .populate("plan", "name weeklyAmount")
            .sort({ createdAt: -1 })
            .limit(10);

        res.json({
            success: true,
            dashboard: {
                totalMembers,
                totalSavings,
                pendingPayments,
                approvedPayments: approvedPayments.length,
                rejectedPayments,
                recentPayments
            }
        });

    } catch (error) {
        console.error("Admin dashboard error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to load admin dashboard."
        });
    }
};