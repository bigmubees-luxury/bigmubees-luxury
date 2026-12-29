const Programme = require("../models/Programme");

// GET PROGRAMME SETTINGS
exports.getProgramme = async (req, res) => {
    try {
        let programme = await Programme.findOne();

        if (!programme) {
            return res.status(404).json({
                success: false,
                message: "Programme settings have not been created."
            });
        }

        res.json({
            success: true,
            programme
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to retrieve programme settings."
        });
    }
};

// CREATE OR UPDATE PROGRAMME SETTINGS
exports.updateProgramme = async (req, res) => {
    try {
        const { name, startDate, durationWeeks, isOpen } = req.body;

        if (!startDate || !durationWeeks || durationWeeks < 1) {
            return res.status(400).json({
                success: false,
                message: "A valid start date and duration are required."
            });
        }

        const programme = await Programme.findOneAndUpdate(
            {},
            {
                name: name || "BIGMUBEE'S LUXURY Savings Programme",
                startDate,
                durationWeeks,
                isOpen
            },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );

        res.json({
            success: true,
            message: "Programme settings saved successfully.",
            programme
        });

    } catch (error) {
        console.error("Programme update error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to save programme settings."
        });
    }
};