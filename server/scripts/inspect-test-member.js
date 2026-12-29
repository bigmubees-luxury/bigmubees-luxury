require("dns").setServers(["8.8.8.8", "8.8.4.4"]);
require("dotenv").config();
const mongoose = require("mongoose");
const Member = require("../models/Member");
const Plan = require("../models/Plan");
const Contribution = require("../models/Contribution");

async function inspect() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        const members = await Member.find({
            fullName: /Nursesprep/i
        }).select("fullName email selectedPlan redeemedSavings");

        for (const member of members) {
            const plan = await Plan.findById(member.selectedPlan);
            const contributions = await Contribution.find({
                member: member._id
            }).sort({ weekNumber: 1 });

            console.log({
                memberId: member._id,
                fullName: member.fullName,
                email: member.email,
                plan: plan?.name,
                weeklyAmount: plan?.weeklyAmount,
                existingContributions: contributions.length,
                approvedWeeks: contributions.filter(c => c.status === "approved").length
            });
        }
    } catch (error) {
        console.error(error.message);
    } finally {
        await mongoose.disconnect();
    }
}

inspect();

