const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Member = require("../models/Member");
const Plan = require("../models/Plan");

const generateToken = (id) => {
    return jwt.sign(
        { id, role: "member" },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
};

// MEMBER REGISTRATION
exports.registerMember = async (req, res) => {
    try {
        const { fullName, email, phone, password, planId } = req.body;

        if (!fullName || !email || !phone || !password || !planId) {
            return res.status(400).json({
                success: false,
                message: "Please complete all required fields."
            });
        }

        const existingMember = await Member.findOne({
            email: email.toLowerCase()
        });

        if (existingMember) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        const plan = await Plan.findOne({
            _id: planId,
            isActive: true
        });

        if (!plan) {
            return res.status(400).json({
                success: false,
                message: "Please select a valid active savings plan."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const member = await Member.create({
            fullName,
            email,
            phone,
            password: hashedPassword,
            selectedPlan: plan._id
        });

        res.status(201).json({
            success: true,
            message: "Registration successful.",
            token: generateToken(member._id),
            member: {
                id: member._id,
                fullName: member.fullName,
                email: member.email,
                phone: member.phone,
                selectedPlan: member.selectedPlan
            }
        });

    } catch (error) {
        console.error("Member registration error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to complete registration."
        });
    }
};

// MEMBER LOGIN
exports.loginMember = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const member = await Member.findOne({
            email: email.toLowerCase()
        });

        if (!member) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        if (member.accountStatus !== "active") {
            return res.status(403).json({
                success: false,
                message: "Your account is currently suspended."
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            member.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        res.json({
            success: true,
            message: "Login successful.",
            token: generateToken(member._id),
            member: {
                id: member._id,
                fullName: member.fullName,
                email: member.email,
                phone: member.phone,
                selectedPlan: member.selectedPlan
            }
        });

    } catch (error) {
        console.error("Member login error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to complete login."
        });
    }
};