// [SECTION] Dependencies
const Product = require("../models/Product");
const auth = require("../auth");
const errorHandler = require("../errorHandler");

// Create Product (Admin) -> 201
module.exports.createProduct = async (req, res) => {
  try {
    const { name, description, price } = req.body;

    const product = new Product({ name, description, price, isActive: true });
    const saved = await product.save();

    return res.status(201).send({
      message: "Product created successfully",
      product: saved
    });
  } catch {
    return res.status(500).send({ message: "Error creating product" });
  }
};

// Get all products (Admin) -> 200 array
module.exports.getAllProducts = async (req, res) => {
  try {
    const products = await Product.find({});
    return res.status(200).send(products); // MUST be an array
  } catch {
    return res.status(500).send({ message: "Error retrieving products" });
  }
};

// Get all active products (Public) -> 200 array
module.exports.getAllActiveProducts = async (req, res) => {
  try {
    const products = await Product.find({ isActive: true });
    return res.status(200).send(products);
  } catch {
    return res.status(500).send({ message: "Error retrieving active products" });
  }
};

// Get single product (Public) -> 200 object or 404
module.exports.getSingleProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.productId);
    if (!product) return res.status(404).send({ message: "Product not found" });
    return res.status(200).send(product);
  } catch {
    return res.status(500).send({ message: "Error retrieving product" });
  }
};

// Update product (Admin) -> 200 + updated product
module.exports.updateProduct = async (req, res) => {
  try {
    const updated = await Product.findByIdAndUpdate(
      req.params.productId,
      { name: req.body.name, description: req.body.description, price: req.body.price },
      { new: true }
    );
    if (!updated) return res.status(404).send({ message: "Product not found" });

    return res.status(200).send({
      message: "Product updated successfully",
      product: updated
    });
  } catch {
    return res.status(500).send({ message: "Error updating product" });
  }
};

// Archive product (Admin) -> 200
module.exports.archiveProduct = async (req, res) => {
  try {
    const updated = await Product.findByIdAndUpdate(
      req.params.productId,
      { isActive: false },
      { new: true }
    );
    if (!updated) return res.status(404).send({ message: "Product not found" });

    return res.status(200).send({
      message: "Product archived successfully",
      product: updated
    });
  } catch {
    return res.status(500).send({ message: "Error archiving product" });
  }
};

// Activate product (Admin) -> 200
module.exports.activateProduct = async (req, res) => {
  try {
    const updated = await Product.findByIdAndUpdate(
      req.params.productId,
      { isActive: true },
      { new: true }
    );
    if (!updated) return res.status(404).send({ message: "Product not found" });

    return res.status(200).send({
      message: "Product activated successfully",
      product: updated
    });
  } catch {
    return res.status(500).send({ message: "Error activating product" });
  }
};

// Search by name (Public) -> 200 array
module.exports.searchByName = async (req, res) => {
  try {
    const { name } = req.body;
    const products = await Product.find({ name: { $regex: name || "", $options: "i" } });
    return res.status(200).send(products);
  } catch {
    return res.status(500).send({ message: "Error searching products by name" });
  }
};

// Search by price (Public) -> 200 array
module.exports.searchByPrice = async (req, res) => {
  try {
    const { minPrice = 0, maxPrice = Number.MAX_SAFE_INTEGER } = req.body || {};
    const products = await Product.find({ price: { $gte: minPrice, $lte: maxPrice } });
    return res.status(200).send(products);
  } catch {
    return res.status(500).send({ message: "Error searching products by price" });
  }
};


