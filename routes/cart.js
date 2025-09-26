const express = require('express');
const router = express.Router();

const { verify } = require('../auth');
const cartController = require('../controllers/cart');

// Use verify middleware directly
router.get('/get-cart', verify, cartController.getCart);

router.post('/add-to-cart', verify, cartController.addToCart);

router.patch('/update-cart-quantity', verify, cartController.updateCartQuantity);

router.get('/active', verify, cartController.getActive);

// Remove from cart
router.patch("/:productId/remove-from-cart", verify, cartController.removeFromCart);

// Clear cart
router.put("/clear-cart", verify, cartController.clearCart);

module.exports = router;