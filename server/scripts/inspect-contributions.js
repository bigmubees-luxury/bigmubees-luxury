require("dns").setServers(["8.8.8.8", "8.8.4.4"]);
require("dotenv").config();
const mongoose = require("mongoose");
const Member = require("../models/Member");
const Contribution = require("../models/Contribution");

async function inspect() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        const member = await Member.findOne({
            fullName: /Nursesprep/i
        });

        if (!member) throw new Error("Test member not found.");

        const contributions = await Contribution.find({
            member: member._id
        }).sort({ weekNumber: 1 });

        console.table(contributions.map(c => ({
            week: c.weekNumber,
            amount: c.amount,
            status: c.status,
            plan: String(c.plan),
            dueDate: c.dueDate.toISOString().slice(0, 10)
        })));
    } catch (error) {
        console.error(error.message);
    } finally {
        await mongoose.disconnect();
    }
}

inspect();
