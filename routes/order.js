// routes/orderRoutes.js
const express = require("express");
const router = express.Router();

const orderController = require("../controllers/order");
const { verify, verifyAdmin } = require("../auth");


// [SECTION] Create Order (Checkout)
router.post("/checkout", verify, orderController.checkout);

// [SECTION] Retrieve logged-in user's orders
router.get("/my-orders", verify, orderController.getMyOrders);

// [SECTION] Retrieve all users' orders (Admin only)
router.get("/all-orders", verify, verifyAdmin, orderController.getAllOrders);

module.exports = router;