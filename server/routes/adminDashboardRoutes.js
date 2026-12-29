const express = require("express");
const router = express.Router();

const {
    getAdminDashboard
} = require("../controllers/adminDashboardController");

const authMiddleware = require("../middleware/authMiddleware");

router.get(
    "/",
    authMiddleware("admin"),
    getAdminDashboard
);

module.exports = router;