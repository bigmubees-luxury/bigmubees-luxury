
const mongoose = require("mongoose");

const planSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        weeklyAmount: {
            type: Number,
            required: true,
            min: 1
        },

        description: {
            type: String,
            default: ""
        },

        durationWeeks: {
            type: Number,
            default: 28
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Plan", planSchema);
