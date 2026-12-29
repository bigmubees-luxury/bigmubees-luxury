const Product = require("../models/Product");
const fs = require("fs");
const path = require("path");
// GET ALL PRODUCTS FOR ADMIN
exports.getAllProducts = async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });

        res.json({
            success: true,
            products
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to retrieve products."
        });
    }
};

// GET ALL AVAILABLE PRODUCTS
exports.getProducts = async (req, res) => {
    try {
        const products = await Product.find({ isAvailable: true })
            .sort({ createdAt: -1 });

        res.json({ success: true, products });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to retrieve products."
        });
    }
};

// CREATE PRODUCT
exports.createProduct = async (req, res) => {
    try {
        const { name, price, description, category } = req.body;

        if (!name || price === undefined || Number(price) < 0 || !req.file) {
            return res.status(400).json({
                success: false,
                message: "Product name, valid price and product photo are required."
            });
        }

        const product = await Product.create({
            name,
            price: Number(price),
            description,
            category,
            image: `/images/products/${req.file.filename}`
        });

        res.status(201).json({
            success: true,
            message: "Product added successfully.",
            product
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to add product."
        });
    }
};

// UPDATE PRODUCT
exports.updateProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        const { name, price, description, category, isAvailable } = req.body;

        if (name !== undefined) product.name = name;
        if (price !== undefined) {
            if (Number(price) < 0 || !Number.isFinite(Number(price))) {
                return res.status(400).json({
                    success: false,
                    message: "Enter a valid product price."
                });
            }
            product.price = Number(price);
        }
        if (description !== undefined) product.description = description;
        if (category !== undefined) product.category = category;
        if (isAvailable !== undefined) {
            product.isAvailable = isAvailable === "true" || isAvailable === true;
        }

        if (req.file) {
            const oldImage = product.image;
            product.image = `/images/products/${req.file.filename}`;

            if (oldImage && oldImage.startsWith("/images/products/")) {
                const oldPath = path.join(
                    __dirname,
                    "../../public",
                    oldImage.replace(/^\//, "")
                );
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            }
        }

        await product.save();

        res.json({
            success: true,
            message: "Product updated successfully.",
            product
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to update product."
        });
    }
};

// DELETE PRODUCT
exports.deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        if (product.image && product.image.startsWith("/images/products/")) {
            const imagePath = path.join(
                __dirname,
                "../../public",
                product.image.replace(/^\//, "")
            );
            if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
        }

        await product.deleteOne();

        res.json({
            success: true,
            message: "Product deleted successfully."
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to delete product."
        });
    }
};

