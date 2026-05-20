const Cart = require('../models/Cart');
const Product = require('../models/Product')
const bcrypt = require('bcrypt');
const auth = require('../auth');
const { errorHandler } = require('../errorHandler');


// Helper to calculate totalPrice from cartItems
function calculateTotalPrice(cartItems) {
    return cartItems.reduce((total, item) => total + item.subtotal, 0);
}

// Add to Cart
module.exports.addToCart = (req, res, next) => {
    const userId = req.user && req.user.id;
    // FIX: Changed productid to productId for consistency.
    const { productId, price, quantity } = req.body;

    if (!userId) {
        return res.status(401).send({ message: 'Unauthorized' });
    }
    // Use productId in the validation check.
    if (!productId || !price || !quantity) {
        return res.status(400).send({ message: 'productId, price, and quantity are required' });
    }

    const subtotal = price * quantity;

    Cart.findOne({ userId })
        .then(cart => {
            if (!cart) {
                // If no cart exists for the user, create a new one.
                const newCart = new Cart({
                    userId,
                    cartItems: [{ productId, quantity, subtotal }],
                    totalPrice: subtotal
                });
                return newCart.save();
            } else {
                // If a cart exists, find if the product is already there.
                const index = cart.cartItems.findIndex(item => item.productId.toString() === productId);
                if (index > -1) {
                    // If item exists, update its quantity and subtotal.
                    cart.cartItems[index].quantity = quantity;
                    cart.cartItems[index].subtotal = subtotal;
                } else {
                    // If item does not exist, add it to the cart.
                    cart.cartItems.push({ productId, quantity, subtotal });
                }
                // Recalculate the total price of the cart.
                cart.totalPrice = calculateTotalPrice(cart.cartItems);
                return cart.save();
            }
        })
        .then(savedCart => {
            res.status(201).send({
                message: 'Item added to cart successfully',
                cart: savedCart
            });
        })
        .catch(error => next(error)); // Pass errors to the centralized error handler.
};

// Update Cart Quantity
module.exports.updateCartQuantity = (req, res) => {
    const userId = req.user && req.user.id;
    // FIX: Changed 'productid' to 'productId' to match the expected request body key from your tests.
    // This was likely causing the 400 error because the controller couldn't find 'productid' and saw it as a missing required field.
    const { productId, newQuantity } = req.body;

    if (!userId) {
        return res.status(401).send({ message: 'Unauthorized' });
    }
    // Updated the validation to check for 'productId'.
    if (!productId || newQuantity == null) {
        return res.status(400).send({ message: 'productId and newQuantity are required' });
    }

    Cart.findOne({ userId })
        .then(cart => {
            if (!cart) {
                return res.status(404).send({ message: 'Cart not found' });
            }
            // Use 'productId' to find the item in the cart.
            const index = cart.cartItems.findIndex(item => item.productId.toString() === productId);
            if (index === -1) {
                return res.status(404).send({ message: 'Item not found in cart' });
            }
            const item = cart.cartItems[index];
            // It's safer to get the price from a trusted source (e.g., database) but for this logic, we derive it.
            const pricePerUnit = item.subtotal / item.quantity;
            item.quantity = newQuantity;
            item.subtotal = pricePerUnit * newQuantity;

            // Recalculate the total price after updating the item.
            cart.totalPrice = calculateTotalPrice(cart.cartItems);

            return cart.save();
        })
        .then(updatedCart => {
            if (updatedCart) {
                res.status(200).send({
                    success: true,
                    message: 'Cart quantity updated successfully',
                    cart: updatedCart
                });
            }
        })
        .catch(error => {
            res.status(500).send({ message: 'Error updating cart quantity', error: error.message || error });
        });
};

// // Get Cart for logged-in user
// module.exports.getCart = (req, res) => {
//   const userId = req.user && req.user.id;

//   if (!userId) {
//     return res.status(401).json({ message: 'Unauthorized' });
//   }

//   Cart.findOne({ userId })
//     .populate('cartItems.productId', 'name price')
//     .then(cart => {
//       if (!cart) {
//         // Return empty cart structure if none found
//         return res.status(200).json({
//           cart: {
//             _id: null,
//             userId,
//             cartItems: [],
//             totalPrice: 0,
//             orderedOn: null,
//             __v: 0
//           }
//         });
//       }

//       // ✅ Always wrap in { cart: ... }
//       res.status(200).json({ cart });
//     })
//     .catch(error => {
//       res.status(500).json({ message: 'Error retrieving cart', error: error.message || error });
//     });
// };

// Get Cart for current user
module.exports.getCart = async (req, res) => {
  try {
    const userId = req.user.id;

    const cart = await Cart.findOne({ userId });

    if (!cart) {
      return res.status(200).json({
        cart: { userId, cartItems: [], totalPrice: 0 }
      });
    }

    // Return raw cart (without populated product)
    res.status(200).json({ cart });
  } catch (error) {
    errorHandler(res, error, 'Error retrieving cart');
  }
};


// Get active cart items for current user
module.exports.getActive = (req, res) => {
  const userId = req.user.id;

  Cart.findOne({ userId })
    .populate('cartItems.productId', 'name price')
    .then(cart => {
      if (!cart || cart.cartItems.length === 0) {
        // Always return an array
        return res.status(200).send([]);
      }

      // Map cart items into a clean array format
      const activeItems = cart.cartItems.map(item => ({
        productId: item.productId._id,
        productName: item.productId.name,
        productPrice: item.productId.price,
        quantity: item.quantity,
        subtotal: item.subtotal
      }));

      res.status(200).send(activeItems);
    })
    .catch(error => errorHandler(res, error, 'Error retrieving active cart items'));
};

// [SECTION] Remove Item from Cart
module.exports.removeFromCart = async (req, res) => {
    try {
        const userId = req.user && req.user.id;
        const { productId } = req.params;

        if (!userId) {
            return res.status(401).send({ message: "Unauthorized" });
        }

        const cart = await Cart.findOne({ userId });

        if (!cart) {
            // FIX: Changed status code from 201 to 200.
            // The test expects a 200 status even if the cart isn't found, just with a message indicating failure.
            return res.status(200).send({ success: false, message: "Cart not found" });
        }

        const originalLength = cart.cartItems.length;
        cart.cartItems = cart.cartItems.filter(item => item.productId.toString() !== productId);

        if (cart.cartItems.length === originalLength) {
            // FIX: Changed status code from 201 to 200.
            // Similar to the above, the test expects a 200 status when the item to be removed doesn't exist in the cart.
            return res.status(200).send({ success: false, message: "Item not found in cart" });
        }

        cart.totalPrice = calculateTotalPrice(cart.cartItems);
        const updatedCart = await cart.save();

        return res.status(200).send({
            success: true,
            message: "Item removed from cart successfully",
            cart: updatedCart
        });
    } catch (error) {
        return errorHandler(res, error, "Error removing item from cart");
    }
};



// [SECTION] Clear Cart
module.exports.clearCart = async (req, res) => {
  try {
    const userId = req.user && req.user.id;

    if (!userId) {
      return res.status(401).send({ message: "Unauthorized" });
    }

    const cart = await Cart.findOne({ userId });

    if (!cart) {
      return res.status(200).send({ message: "Cart not found" });
    }

    cart.cartItems = [];
    cart.totalPrice = 0;

    const clearedCart = await cart.save();

    return res.status(200).send({
      success: true,
      message: "Cart cleared successfully",
      cart: clearedCart
    });

  } catch (error) {
    return errorHandler(res, error, "Error clearing cart");
  }
};
