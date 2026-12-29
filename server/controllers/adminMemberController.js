const Member = require("../models/Member");
const Payment = require("../models/Payment");

// GET ALL MEMBERS
exports.getAllMembers = async (req, res) => {
    try {
        const members = await Member.find()
            .select("-password")
            .populate("selectedPlan")
            .sort({ createdAt: -1 });

        const membersWithSavings = await Promise.all(
            members.map(async (member) => {
                const payments = await Payment.find({
                    member: member._id,
                    status: "approved"
                });

                const totalSavings = payments.reduce(
                    (total, payment) => total + payment.amount,
                    0
                );

                return {
                    ...member.toObject(),
                    totalSavings
                };
            })
        );

        res.json({
            success: true,
            totalMembers: members.length,
            members: membersWithSavings
        });

    } catch (error) {
        console.error("Member retrieval error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve members."
        });
    }
};