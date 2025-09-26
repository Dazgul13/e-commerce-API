// routes/products.js
const express = require("express");
const router = express.Router();
const productController = require("../controllers/product");
const { verify, verifyAdmin } = require("../auth");

// Create Product (Admin)
router.post("/", verify, verifyAdmin, productController.createProduct);

// Retrieve all products (Admin)
router.get("/all", verify, verifyAdmin, productController.getAllProducts);

// Retrieve all active products (Public)
router.get("/active", productController.getAllActiveProducts);

// Retrieve single product (Public)
router.get("/:productId", productController.getSingleProduct);

// Update product (Admin)
router.patch("/:productId/update", verify, verifyAdmin, productController.updateProduct);

// Archive product (Admin)
router.patch("/:productId/archive", verify, verifyAdmin, productController.archiveProduct);

// Activate product (Admin)
router.patch("/:productId/activate", verify, verifyAdmin, productController.activateProduct);

// Search (Public)
router.post("/search-by-name", productController.searchByName);
router.post("/search-by-price", productController.searchByPrice);

module.exports = router;
