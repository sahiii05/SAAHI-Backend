const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(express.json());
app.use(cors());

const dns = require("dns");
dns.setServers(["1.1.1.1", "8.8.8.8"]);

const PORT = process.env.PORT || 5000;
const MONGO_URI = "mongodb+srv://sahildargewale4_db_user:sahil1010@cluster0.wliq4z6.mongodb.net/sahiiicom?retryWrites=true&w=majority";

mongoose.connect(MONGO_URI)
  .then(() => console.log("MongoDB Connected Successfully"))
  .catch((err) => console.log("MongoDB Connection Error: ", err));

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  price: { type: Number, required: true },
  stock: { type: String, default: "In Stock" },
  img: { type: String }
});

const Product = mongoose.model("Product", productSchema);

const cartSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.Mixed, required: true },
  name: { type: String },
  price: { type: String },
  size: { type: String },
  color: { type: String },
  quantity: { type: Number, default: 1, required: true }
});

const Cart = mongoose.model("Cart", cartSchema);

app.get("/api/products", async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/products", async (req, res) => {
  try {
    const { name, category, price, stock, img } = req.body;
    const newProduct = new Product({ name, category, price, stock, img });
    await newProduct.save();
    res.status(201).json({ message: "Product added successfully", newProduct });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete("/api/products/:id", async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: "Product deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/cart", async (req, res) => {
  try {
    const cartItems = await Cart.find();
    res.json(cartItems);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/cart", async (req, res) => {
  try {
    const { productId, name, price, quantity, size, color } = req.body;
    
    const existingItem = await Cart.findOne({ productId, size });
    
    if (existingItem) {
      existingItem.quantity += (quantity || 1);
      await existingItem.save();
      return res.json({ message: "Cart updated successfully", existingItem });
    }

    const newItem = new Cart({ 
      productId, 
      name, 
      price, 
      quantity: quantity || 1, 
      size, 
      color 
    });
    
    await newItem.save();
    res.status(201).json({ message: "Added to cart successfully", newItem });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete("/api/cart/:id", async (req, res) => {
  try {
    await Cart.findByIdAndDelete(req.params.id);
    res.json({ message: "Item removed from cart" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});