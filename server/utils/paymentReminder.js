
const Contribution = require("../models/Contribution");

// UPDATE WEEKLY CONTRIBUTION STATUSES
const updateOverdueContributions = async () => {
    try {
        const now = new Date();

        // Mark upcoming contributions as due when deadline arrives
        const dueResult = await Contribution.updateMany(
            {
                status: "upcoming",
                dueDate: { $lte: now }
            },
            {
                $set: { status: "due" }
            }
        );

        // Mark unpaid contributions as overdue after deadline
        const overdueResult = await Contribution.updateMany(
            {
                status: "due",
                dueDate: { $lt: now }
            },
            {
                $set: { status: "overdue" }
            }
        );

        console.log(
            `Weekly schedule updated: ${dueResult.modifiedCount} due, ` +
            `${overdueResult.modifiedCount} overdue.`
        );

    } catch (error) {
        console.error(
            "Weekly contribution update failed:",
            error.message
        );
    }
};

module.exports = updateOverdueContributions;
