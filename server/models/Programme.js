const mongoose = require("mongoose");

const programmeSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            default: "BIGMUBEE'S LUXURY Savings Programme"
        },

        startDate: {
            type: Date,
            required: true
        },

        durationWeeks: {
            type: Number,
            default: 28
        },

        isOpen: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Programme", programmeSchema);