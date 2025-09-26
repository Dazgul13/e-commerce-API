const mongoose = require("mongoose");

const cartItemSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product", // assumes you have a Product model
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, "Quantity must be at least 1"]
  },
  subtotal: {
    type: Number,
    required: true,
    min: [0, "Subtotal cannot be negative"]
  }
});

const cartSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User", // assumes you have a User model
    required: true,
    unique: true // ensures one cart per user
  },
  cartItems: [cartItemSchema],
  totalPrice: {
    type: Number,
    required: true,
    min: [0, "Total price cannot be negative"],
    default: 0
  },
  orderedOn: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Cart", cartSchema);
