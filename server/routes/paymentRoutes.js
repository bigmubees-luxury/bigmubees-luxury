const express = require("express");
const router = express.Router();

const {
    submitPayment,
    getMemberPayments,
    getPendingPayments,
    reviewPayment
} = require("../controllers/paymentController");

const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

// MEMBER ROUTES
router.post(
    "/submit",
    authMiddleware("member"),
    upload.single("evidence"),
    submitPayment
);

router.get(
    "/history",
    authMiddleware("member"),
    getMemberPayments
);

// ADMIN ROUTES
router.get(
    "/pending",
    authMiddleware("admin"),
    getPendingPayments
);

router.patch(
    "/review/:paymentId",
    authMiddleware("admin"),
    reviewPayment
);

module.exports = router;