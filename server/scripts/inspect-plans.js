require("node:dns").setServers(["8.8.8.8", "8.8.4.4"]);
require("dotenv").config();
const mongoose = require("mongoose");
const Plan = require("../models/Plan");

async function check() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const plans = await Plan.find({}).select("name weeklyAmount isActive");
        console.table(plans.map(p => ({
            id: String(p._id),
            name: p.name,
            weeklyAmount: p.weeklyAmount,
            active: p.isActive
        })));
    } catch (error) {
        console.error(error.message);
    } finally {
        await mongoose.disconnect();
    }
}
check();
