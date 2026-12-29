const mongoose = require("mongoose");

const memberSchema = new mongoose.Schema(
    {
        fullName: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        phone: {
            type: String,
            required: true,
            trim: true
        },

        password: {
            type: String,
            required: true
        },

        selectedPlan: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Plan",
            default: null
        },

        redeemedSavings: {
            type: Number,
            default: 0,
            min: 0
        },
        accountStatus: {
            type: String,
            enum: ["active", "suspended"],
            default: "active"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Member", memberSchema);
