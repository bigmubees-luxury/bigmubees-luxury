const express = require("express");
const router = express.Router();

const {
    getProgramme,
    updateProgramme
} = require("../controllers/programmeController");

const authMiddleware = require("../middleware/authMiddleware");

router.get("/", getProgramme);

router.put(
    "/",
    authMiddleware("admin"),
    updateProgramme
);

module.exports = router;