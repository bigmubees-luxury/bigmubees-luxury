require("dns").setServers(["8.8.8.8", "8.8.4.4"]);
require("dotenv").config();

const mongoose = require("mongoose");
const Payment = require("../models/Payment");
const Contribution = require("../models/Contribution");
const Member = require("../models/Member");

(async () => {
    await mongoose.connect(process.env.MONGODB_URI);

    const id = "6b3316bf56fcce0f96d9e434";

    const member = await Member.findById(id);

    const payments = await Payment.find({
        member: id,
        adminNote: "TEST_SIMULATION_ONLY"
    });

    const weeks = await Contribution.find({
        member: id,
        weekNumber: { $gte: 2, $lte: 28 },
        status: "approved"
    });

    console.log("Member:", member?.fullName);
    console.log("Simulated payments:", payments.length);
    console.log("Approved weeks 2-28:", weeks.length);
    console.log("Simulation amount:", payments.reduce((sum, p) => sum + p.amount, 0));

    await mongoose.disconnect();
})().catch(error => {
    console.error(error.message);
    process.exit(1);
});

