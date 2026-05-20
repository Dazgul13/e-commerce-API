// models/Product.js
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Product name is required"]
  },
  description: {
    type: String,
    required: [true, "Description is required"]
  },
  price: {
    type: Number,
    required: [true, "Price is required"]
  },
  isActive: {
    type: Boolean,
    default: true
  },
  image: {
    type: String,
    default: ""
  },
  createdOn: {
    type: Date,
    default: new Date()
  }
});

module.exports = mongoose.model("Product", productSchema);
