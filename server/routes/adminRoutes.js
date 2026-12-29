const express = require("express");
const router = express.Router();

const { loginAdmin } = require("../controllers/adminController");
const authLimiter = require("../middleware/authRateLimit");

router.post("/login", authLimiter, loginAdmin);

module.exports = router;
