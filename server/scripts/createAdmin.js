const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const Admin = require("../models/Admin");
const connectDB = require("../config/database");

dotenv.config();

const createAdmin = async () => {
    try {
        await connectDB();

        const fullName = "System Administrator";
        const email = "admin@bigmubeesluxury.com";
        const password = "YOUR_PRIVATE_ADMIN_PASSWORD";

        const existingAdmin = await Admin.findOne({ email });

        if (existingAdmin) {
            console.log("Admin account already exists.");
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        await Admin.create({
            fullName,
            email,
            password: hashedPassword
        });

        console.log("Admin account created successfully.");
        console.log("Email:", email);

    } catch (error) {
        console.error("Admin creation failed:", error.message);
    } finally {
        const mongoose = require("mongoose");
        await mongoose.disconnect();
    }
};

createAdmin();