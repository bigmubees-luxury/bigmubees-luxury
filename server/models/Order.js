const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
    {
        member: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Member",
            required: true
        },

        items: [
            {
                product: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Product",
                    required: true
                },
                productName: {
                    type: String,
                    required: true
                },
                quantity: {
                    type: Number,
                    required: true,
                    min: 1
                },
                price: {
                    type: Number,
                    required: true,
                    min: 0
                }
            }
        ],

        deliveryName: {
            type: String,
            required: true,
            trim: true
        },

        deliveryPhone: {
            type: String,
            required: true,
            trim: true
        },

        deliveryAddress: {
            type: String,
            required: true,
            trim: true
        },
        totalAmount: {
            type: Number,
            required: true,
            min: 0
        },

        paymentMethod: {
            type: String,
            enum: ["personal_money", "savings_redemption"],
            default: "personal_money"
        },

        paymentEvidence: {
            type: String,
            default: ""
        },

        paymentStatus: {
            type: String,
            enum: ["unpaid", "pending", "approved", "rejected"],
            default: "unpaid"
        },

        orderStatus: {
            type: String,
            enum: ["pending", "confirmed", "processing", "delivered", "cancelled"],
            default: "pending"
        },

        adminNote: {
            type: String,
            default: ""
        }
    },
    { timestamps: true }
);

orderSchema.index(
    { member: 1 },
    {
        unique: true,
        partialFilterExpression: {
            paymentMethod: "savings_redemption",
            paymentStatus: "pending"
        }
    }
);
module.exports = mongoose.model("Order", orderSchema);


