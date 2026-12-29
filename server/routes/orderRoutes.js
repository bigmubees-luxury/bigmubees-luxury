const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const {
    createOrder,
    getRedemptionBalance,
    createRedemptionOrder,
    submitOrderPayment,
    getMemberOrders,
    getAllOrders,
    reviewOrderPayment,
    updateOrderStatus
} = require("../controllers/orderController");

// MEMBER ROUTES
router.get("/redemption/balance", authMiddleware("member"), getRedemptionBalance);
router.post("/redemption", authMiddleware("member"), createRedemptionOrder);
router.post("/", authMiddleware("member"), createOrder);

router.post(
    "/:orderId/payment",
    authMiddleware("member"),
    upload.single("evidence"),
    submitOrderPayment
);

router.get("/my-orders", authMiddleware("member"), getMemberOrders);

// ADMIN ROUTES
router.get("/admin/all", authMiddleware("admin"), getAllOrders);

router.put(
    "/admin/:orderId/payment",
    authMiddleware("admin"),
    reviewOrderPayment
);

router.put(
    "/admin/:orderId/status",
    authMiddleware("admin"),
    updateOrderStatus
);

module.exports = router;

