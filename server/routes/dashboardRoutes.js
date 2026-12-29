const express = require("express");
const router = express.Router();

const {
    getMemberDashboard
} = require("../controllers/dashboardController");

const authMiddleware = require("../middleware/authMiddleware");

router.get(
    "/member",
    authMiddleware("member"),
    getMemberDashboard
);

module.exports = router;