const mongoose = require("mongoose");

const contributionSchema = new mongoose.Schema(
    {
        member: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Member",
            required: true
        },

        plan: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Plan",
            required: true
        },

        amount: {
            type: Number,
            required: true,
            min: 1
        },

        weekNumber: {
            type: Number,
            required: true,
            min: 1,
            max: 28
        },

        dueDate: {
            type: Date,
            required: true
        },

        payment: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Payment",
            default: null
        },

        status: {
            type: String,
            enum: ["upcoming", "due", "pending", "approved", "rejected", "overdue"],
            default: "upcoming"
        },

        approvedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

contributionSchema.index(
    { member: 1, weekNumber: 1 },
    { unique: true }
);

module.exports = mongoose.model("Contribution", contributionSchema);