require("dotenv").config();
require("node:dns").setServers(["8.8.8.8", "8.8.4.4"]);

const mongoose = require("mongoose");
const Order = require("../models/Order");

async function fixRejectedOrders() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        const result = await Order.updateMany(
            {
                paymentMethod: "savings_redemption",
                paymentStatus: "rejected",
                orderStatus: "pending"
            },
            {
                $set: { orderStatus: "cancelled" }
            }
        );

        console.log("Matched:", result.matchedCount);
        console.log("Updated:", result.modifiedCount);
        console.log("Rejected orders corrected successfully.");
    } catch (error) {
        console.error("Update failed:", error.message);
    } finally {
        await mongoose.disconnect();
    }
}

fixRejectedOrders();
