require("dns").setServers(["8.8.8.8", "8.8.4.4"]);
require("dotenv").config();
const mongoose = require("mongoose");
const Plan = require("../models/Plan");
const Member = require("../models/Member");

async function check() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const member = await Member.findOne({ fullName: /Nursesprep/i })
            .populate("selectedPlan");

        console.log({
            member: member.fullName,
            selectedPlan: member.selectedPlan?.name,
            weeklyAmount: member.selectedPlan?.weeklyAmount
        });
    } catch (error) {
        console.error(error.message);
    } finally {
        await mongoose.disconnect();
    }
}
check();

