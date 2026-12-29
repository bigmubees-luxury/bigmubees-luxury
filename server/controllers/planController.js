const Plan = require("../models/Plan");

// GET ACTIVE PLANS
exports.getActivePlans = async (req, res) => {
    try {
        const plans = await Plan.find({ isActive: true }).sort({
            weeklyAmount: 1
        });

        res.json({
            success: true,
            plans
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to retrieve savings plans."
        });
    }
};

// CREATE PLAN
exports.createPlan = async (req, res) => {
    try {
        const { name, weeklyAmount, description } = req.body;

        if (!name || !weeklyAmount || weeklyAmount <= 0) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid plan name and weekly amount."
            });
        }

        const plan = await Plan.create({
            name,
            weeklyAmount,
            description
        });

        res.status(201).json({
            success: true,
            message: "Savings plan created successfully.",
            plan
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to create savings plan."
        });
    }
};
// UPDATE SAVINGS PLAN
exports.updatePlan = async (req, res) => {
    try {
        const { name, weeklyAmount, description } = req.body;

        const plan = await Plan.findByIdAndUpdate(
            req.params.planId,
            {
                name,
                weeklyAmount,
                description
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!plan) {
            return res.status(404).json({
                success: false,
                message: "Savings plan not found."
            });
        }

        res.json({
            success: true,
            message: "Savings plan updated successfully.",
            plan
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to update savings plan."
        });
    }
};

// DEACTIVATE SAVINGS PLAN
exports.deactivatePlan = async (req, res) => {
    try {
        const plan = await Plan.findByIdAndUpdate(
            req.params.planId,
            { isActive: false },
            { new: true }
        );

        if (!plan) {
            return res.status(404).json({
                success: false,
                message: "Savings plan not found."
            });
        }

        res.json({
            success: true,
            message: "Savings plan deactivated successfully.",
            plan
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to deactivate savings plan."
        });
    }
};