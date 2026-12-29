require("dns").setServers(["8.8.8.8", "8.8.4.4"]);
require("dotenv").config();

const mongoose = require("mongoose");
const Member = require("../models/Member");
const Contribution = require("../models/Contribution");
const Payment = require("../models/Payment");

const TEST_MEMBER_ID = "6b3316bf56fcce0f96d9e434";
const TEST_MARKER = "TEST_SIMULATION_ONLY";

async function simulate() {
    let session;

    try {
        await mongoose.connect(process.env.MONGODB_URI);

        const member = await Member.findById(TEST_MEMBER_ID);

        if (!member || member.fullName !== "Nursesprep") {
            throw new Error("Test member verification failed. No changes made.");
        }

        const contributions = await Contribution.find({
            member: member._id
        }).sort({ weekNumber: 1 });

        if (contributions.length !== 28) {
            throw new Error("Expected exactly 28 contributions. No changes made.");
        }

        const approvedWeeks = contributions.filter(
            item => item.status === "approved"
        );

        const remainingWeeks = contributions.filter(
            item => item.weekNumber >= 2 &&
                    item.weekNumber <= 28 &&
                    item.status === "upcoming" &&
                    !item.payment
        );

        if (approvedWeeks.length !== 1 ||
            approvedWeeks[0].weekNumber !== 1 ||
            remainingWeeks.length !== 27) {
            throw new Error("Contribution records have changed. No changes made.");
        }

        const existingSimulation = await Payment.countDocuments({
            member: member._id,
            adminNote: TEST_MARKER
        });

        if (existingSimulation > 0) {
            throw new Error("Simulation already exists. No changes made.");
        }

        session = await mongoose.startSession();

        await session.withTransaction(async () => {
            for (const contribution of remainingWeeks) {
                const payment = new Payment({
                    member: member._id,
                    plan: contribution.plan,
                    contribution: contribution._id,
                    amount: contribution.amount,
                    paymentDate: new Date(),
                    evidence: TEST_MARKER,
                    status: "approved",
                    adminNote: TEST_MARKER
                });

                await payment.save({ session });

                contribution.payment = payment._id;
                contribution.status = "approved";
                contribution.approvedAt = new Date();

                await contribution.save({ session });
            }
        });

        console.log("SIMULATION SUCCESSFUL");
        console.log("Member:", member.fullName);
        console.log("Simulated weeks: 27");
        console.log("Expected approved weeks: 28");
        console.log("Expected savings: ?70,000");
        console.log("Marker:", TEST_MARKER);

    } catch (error) {
        console.error("SIMULATION FAILED:", error.message);
    } finally {
        if (session) await session.endSession();
        await mongoose.disconnect();
    }
}

simulate();
