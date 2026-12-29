const express = require("express");
const router = express.Router();

const {
    getAllMembers
} = require("../controllers/adminMemberController");

const authMiddleware = require("../middleware/authMiddleware");

router.get("/", authMiddleware("admin"), getAllMembers);

module.exports = router;