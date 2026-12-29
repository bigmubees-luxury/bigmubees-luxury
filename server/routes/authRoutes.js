const express = require("express");
const router = express.Router();

const {
    registerMember,
    loginMember
} = require("../controllers/authController");

const authLimiter = require("../middleware/authRateLimit");

router.post("/register", authLimiter, registerMember);
router.post("/login", authLimiter, loginMember);

module.exports = router;
