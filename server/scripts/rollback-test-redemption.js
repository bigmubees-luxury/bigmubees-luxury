require("dns").setServers(["8.8.8.8", "8.8.4.4"]);
require("dotenv").config();

const mongoose = require("mongoose");
const Member = require("../models/Member");
const Contribution = require("../models/Contribution");
const Payment = require("../models/Payment");

const MEMBER_ID = "6b3316bf56fcce0f96d9e434";
const MARKER = "TEST_SIMULATION_ONLY";

async function rollback() {
    let session;

    try {
        await mongoose.connect(process.env.MONGODB_URI);

        const member = await Member.findById(MEMBER_ID);

        if (!member || member.fullName !== "Nursesprep") {
            throw new Error("Member verification failed.");
        }

        const payments = await Payment.find({
            member: MEMBER_ID,
            adminNote: MARKER,
            evidence: MARKER
        });

        const contributions = await Contribution.find({
            member: MEMBER_ID,
            weekNumber: { $gte: 2, $lte: 28 }
        });

        if (payments.length !== 27 || contributions.length !== 27) {
            throw new Error("Record count mismatch. Nothing changed.");
        }

        const paymentIds = payments.map(payment => payment._id);

        for (const contribution of contributions) {
            const linked = payments.find(
                payment =>
                    String(payment._id) === String(contribution.payment) &&
                    String(payment.contribution) === String(contribution._id)
            );

            if (contribution.status !== "approved" || !linked) {
                throw new Error("Record mismatch. Nothing changed.");
            }
        }

        session = await mongoose.startSession();

        await session.withTransaction(async () => {
            const updated = await Contribution.updateMany(
                {
                    member: MEMBER_ID,
                    weekNumber: { $gte: 2, $lte: 28 },
                    status: "approved",
                    payment: { $in: paymentIds }
                },
                {
                    $set: {
                        status: "upcoming",
                        payment: null,
                        approvedAt: null
                    }
                },
                { session }
            );

            if (updated.modifiedCount !== 27) {
                throw new Error("Contribution update count mismatch.");
            }

            const deleted = await Payment.deleteMany({
                _id: { $in: paymentIds },
                member: MEMBER_ID,
                adminNote: MARKER,
                evidence: MARKER
            }).session(session);

            if (deleted.deletedCount !== 27) {
                throw new Error("Payment deletion count mismatch.");
            }
        });

        console.log("ROLLBACK SUCCESSFUL");
        console.log("Simulated payments deleted: 27");
        console.log("Contributions restored: 27");
        console.log("Original week one preserved.");
        console.log("Genuine orders preserved.");

    } finally {
        if (session) await session.endSession();
        await mongoose.disconnect();
    }
}

rollback().catch(error => {
    console.error("ROLLBACK FAILED:", error.message);
    process.exit(1);
});
