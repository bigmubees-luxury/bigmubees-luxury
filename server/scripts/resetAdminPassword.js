const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const Admin = require("../models/Admin");
const connectDB = require("../config/database");

dotenv.config();

async function resetPassword() {
    try {
        if (!process.env.ADMIN_NEW_PASSWORD) {
            throw new Error("New password was not provided.");
        }

        await connectDB();

        const admin = await Admin.findOne({
            email: "admin@bigmubeesluxury.com"
        });

        if (!admin) {
            throw new Error("Admin account not found.");
        }

        admin.password = await bcrypt.hash(
            process.env.ADMIN_NEW_PASSWORD,
            12
        );

        await admin.save();

        console.log("Admin password reset successfully.");

    } catch (error) {
        console.error("Password reset failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

resetPassword();
