const express = require("express");
const router = express.Router();

const {
    getMemberProfile,
    changePlan
} = require("../controllers/memberController");

const authMiddleware = require("../middleware/authMiddleware");

router.get("/profile", authMiddleware("member"), getMemberProfile);

router.put("/change-plan", authMiddleware("member"), changePlan);

module.exports = router;