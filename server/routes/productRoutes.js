const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const router = express.Router();

const {
    getProducts,
    getAllProducts,
    createProduct,
    updateProduct,
    deleteProduct
} = require("../controllers/productController");

const authMiddleware = require("../middleware/authMiddleware");

const uploadDirectory = path.join(
    __dirname,
    "../../public/images/products"
);

if (!fs.existsSync(uploadDirectory)) {
    fs.mkdirSync(uploadDirectory, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDirectory);
    },
    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();
        cb(null, `product-${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Only JPG, PNG and WEBP images are allowed."));
        }
    }
});

// Public: view available products
router.get("/", getProducts);
router.get("/admin/all", authMiddleware("admin"), getAllProducts);

// Admin only: manage products
router.post("/", authMiddleware("admin"), upload.single("image"), createProduct);
router.put("/:productId", authMiddleware("admin"), upload.single("image"), updateProduct);
router.delete("/:productId", authMiddleware("admin"), deleteProduct);

module.exports = router;

