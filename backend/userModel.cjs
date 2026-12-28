const mongoose = require("mongoose");

const adminSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
});

const productSchema = new mongoose.Schema({
  pname: String,
  pimg: String,
  description: String,
  price: Number,
});

const registerSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  gender: String,
  city: String,
  profile: String,
});

const cartSchema = new mongoose.Schema({
  order_date: { type: Date, default: Date.now },
  pid: String,
  uid: String,
  status: { type: String, default: "cart" },
  order_status: { type: String, default: "Placed" },
  payment_method: { type: String, default: "Cash on Delivery" },
  payment_status: { type: String, default: "Pending" },
  amount: { type: Number, default: 0 },
});

const Product = mongoose.model("product", productSchema, "products");
const Admin = mongoose.model("admin", adminSchema, "admins");
const Register = mongoose.model("register", registerSchema, "registers");
const Cart = mongoose.model("cart", cartSchema, "carts");

module.exports = { Admin, Product, Register, Cart };
