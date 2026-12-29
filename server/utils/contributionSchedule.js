
const Contribution = require("../models/Contribution");

// GENERATE INDIVIDUAL 28-WEEK SCHEDULE
const generateContributionSchedule = async (memberId, plan, startDate) => {
    const contributions = [];

    for (let week = 1; week <= 28; week++) {
        const dueDate = new Date(startDate);

        dueDate.setDate(dueDate.getDate() + (week - 1) * 7);

        contributions.push({
            member: memberId,
            plan: plan._id,
            amount: plan.weeklyAmount,
            weekNumber: week,
            dueDate,
            status: week === 1 ? "due" : "upcoming"
        });
    }

    return await Contribution.insertMany(contributions);
};

module.exports = generateContributionSchedule;
