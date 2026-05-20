// Setup the dependencies
const express = require("express");
const mongoose = require("mongoose");
// Allows our backend application to be available to our frontend application
const cors = require("cors");


//[SECTION] Routes
const userRoutes = require("./routes/user");
const productRoutes = require("./routes/product");
const cartRoutes = require('./routes/cart');
const orderRoutes = require('./routes/order');
require('dotenv').config();

// Server setup
const app = express();
// const port = 4000; //please uncomment this line to test in postman
app.use(express.json());

const corsOptions = {
    // allow requests from this origin (client's URL)
    // In production, set CLIENT_URL env var to your Vercel frontend URL
    origin: process.env.CLIENT_URL || "*",
    // Allows credentials (e.g. cookies, authorization)
    credentials: true,
    // Provides a status code to use for successful OPTIONS requests
    optionsSuccessStatus: 200
}

app.use(cors(corsOptions));


// Database connection
// Connecting to MongoDB Atlas
mongoose.connect(process.env.MONGODB_STRING);
// Set notifications for connection success or failure
let db = mongoose.connection; 
db.on("error", console.error.bind(console, "connection error"));
mongoose.connection.once('open', () => console.log('Now connected to MongoDB Atlas.'));

//[SECTION] Backend Routes 
app.use("/users", userRoutes);
app.use("/products", productRoutes);
app.use('/cart', cartRoutes);
app.use('/orders', orderRoutes);

// Start server when run directly (Render deployment)
if (require.main === module) {
    app.listen(process.env.PORT || 4000, () => console.log(`Server running at port ${process.env.PORT || 4000}`));
}

module.exports = { app, mongoose };