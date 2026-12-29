const express = require("express");
const router = express.Router();

const {
    getActivePlans,
    createPlan,
    updatePlan,
    deactivatePlan
} = require("../controllers/planController");

const authMiddleware = require("../middleware/authMiddleware");

router.get("/", getActivePlans);

router.post("/", authMiddleware("admin"), createPlan);

router.put(
    "/:planId",
    authMiddleware("admin"),
    updatePlan
);

router.patch(
    "/:planId/deactivate",
    authMiddleware("admin"),
    deactivatePlan
);

module.exports = router;