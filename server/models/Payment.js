const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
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

        paymentType: {
            type: String,
            enum: ["weekly", "extra"],
            default: "weekly"
        },

        contribution: {
           type: mongoose.Schema.Types.ObjectId,
           ref: "Contribution",
           default: null
       },

        amount: {
            type: Number,
            required: true,
            min: 1
        },

        paymentDate: {
            type: Date,
            default: Date.now
        },

        evidence: {
            type: String,
            required: true
        },

        status: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "pending"
        },

        adminNote: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Payment", paymentSchema);
