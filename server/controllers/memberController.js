const Member = require("../models/Member");
const Plan = require("../models/Plan");
const Contribution = require("../models/Contribution");

// GET MEMBER PROFILE
exports.getMemberProfile = async (req, res) => {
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

        res.json({
            success: true,
            member
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to retrieve member profile."
        });
    }
};

// CHANGE SAVINGS PLAN
exports.changePlan = async (req, res) => {
    try {
        const { planId } = req.body;

        if (!planId) {
            return res.status(400).json({
                success: false,
                message: "Please select a savings plan."
            });
        }

        const plan = await Plan.findOne({
            _id: planId,
            isActive: true
        });

        if (!plan) {
            return res.status(404).json({
                success: false,
                message: "Selected savings plan is unavailable."
            });
        }

        const member = await Member.findById(req.user.id);

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Member not found."
            });
        }

        // UPDATE ONLY UNPAID FUTURE CONTRIBUTIONS
        // Approved and pending contributions remain unchanged.
        await Contribution.updateMany(
            {
                member: member._id,
                status: {
                    $in: ["upcoming", "due", "overdue"]
                }
            },
            {
                $set: {
                    plan: plan._id,
                    amount: plan.weeklyAmount
                }
            }
        );

        member.selectedPlan = plan._id;
        await member.save();

        const updatedMember = await Member.findById(member._id)
            .select("-password")
            .populate("selectedPlan");

        res.json({
            success: true,
            message: "Savings plan changed successfully. Future contributions have been updated.",
            member: updatedMember
        });

    } catch (error) {
        console.error("Change plan error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to change savings plan."
        });
    }
};
