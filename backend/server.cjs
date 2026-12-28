const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { Admin, Product, Register, Cart } = require("./userModel.cjs");

const app = express();
const port = process.env.PORT || 5000;
const mongoUri =
  process.env.MONGO_URI ||
  process.env.MONGODB_URI ||
  "mongodb://localhost:27017/dbProject";

const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(uploadsDir));

// Serve the built storefront. Page visits get the app; fetch() calls fall
// through to the API, which shares paths such as /orders and /cart.
const clientDist = path.join(__dirname, "..", "client", "dist");
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.use((req, res, next) => {
    const isPageVisit =
      req.method === "GET" &&
      req.path !== "/health" &&
      req.accepts(["json", "html"]) === "html";
    if (!isPageVisit) return next();
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname.toLocaleLowerCase());
  },
});

const upload = multer({ storage });

mongoose
  .connect(mongoUri)
  .then(() => {
    console.log("Connected to MongoDB");
  })
  .catch((err) => {
    console.error("Error connecting to MongoDB:", err);
  });

const cartLookupPipeline = [
  {
    $addFields: {
      uidObjectId: {
        $convert: {
          input: "$uid",
          to: "objectId",
          onError: null,
          onNull: null,
        },
      },
      pidObjectId: {
        $convert: {
          input: "$pid",
          to: "objectId",
          onError: null,
          onNull: null,
        },
      },
    },
  },
  {
    $lookup: {
      from: "registers",
      localField: "uidObjectId",
      foreignField: "_id",
      as: "user_details",
    },
  },
  {
    $lookup: {
      from: "products",
      localField: "pidObjectId",
      foreignField: "_id",
      as: "product_details",
    },
  },
];

// Root & Health Check
app.get("/", (req, res) => {
  res.json({
    status: "ok",
    service: "GameKart Unified Backend API",
    mongoState: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    mongo: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

// ========================
// AUTHENTICATION ROUTES
// ========================

// Customer signup
app.post("/signup", upload.single("profile"), async (req, res) => {
  const { name, email, password, gender, city } = req.body;
  const profile = req.file ? req.file.filename : null;

  try {
    const newClientUser = new Register({
      name,
      email,
      password,
      gender,
      city,
      profile,
    });
    await newClientUser.save();
    res.status(201).json({ message: "User registered successfully" });
  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Customer login
app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await Register.findOne({ email, password });
    if (user) {
      res.json({ message: "Login successful", id: user._id });
    } else {
      res.status(401).json({ message: "Invalid email or password" });
    }
  } catch (err) {
    console.error("Client login error:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Admin login
app.post("/admin/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const admin = await Admin.findOne({ email, password });
    if (admin) {
      res.json({ message: "Login successful", id: admin._id });
    } else {
      res.status(401).json({ message: "Invalid email or password" });
    }
  } catch (err) {
    console.error("Admin login error:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Get all registered users (Admin)
app.get("/users", async (req, res) => {
  try {
    const users = await Register.find();
    res.json(users);
  } catch (err) {
    console.error("Error fetching users:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ========================
// PRODUCT ROUTES
// ========================

// Get all products
app.get("/getProducts", async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    console.error("Error fetching products:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Get single product (Admin & Client)
app.get("/getProducts/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: "Product not found" });
    }
  } catch (err) {
    console.error("Error fetching product:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.get("/prodDetails/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: "Product not found" });
    }
  } catch (err) {
    console.error("Error fetching product details:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Search products
app.get("/searchProducts", async (req, res) => {
  const { query = "" } = req.query;
  try {
    const products = await Product.find({
      pname: {
        $regex: String(query).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        $options: "i",
      },
    });
    res.json(products);
  } catch (err) {
    console.error("Error searching products:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Add a new product (Admin)
app.post("/products", upload.single("pimg"), async (req, res) => {
  const { pname, description, price } = req.body;
  const pimg = req.file ? req.file.filename : null;

  try {
    const newProduct = new Product({
      pname,
      pimg,
      description,
      price,
    });
    await newProduct.save();
    res.status(201).json({ message: "Product added successfully" });
  } catch (err) {
    console.error("Error adding product:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Update a product (Admin)
app.put("/updateProducts/:id", async (req, res) => {
  const { id } = req.params;
  const { pname, description, price } = req.body;

  try {
    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      { pname, description, price },
      { new: true }
    );
    if (updatedProduct) {
      res.json({
        message: "Product updated successfully",
        Product: updatedProduct,
      });
    } else {
      res.status(404).json({ message: "Product not found" });
    }
  } catch (err) {
    console.error("Error updating product:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Delete a product (Admin)
app.delete("/Delproducts/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await Product.findByIdAndDelete(id);
    res.json({ message: "Product deleted successfully" });
  } catch (err) {
    console.error("Error deleting product:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ========================
// CART & ORDER ROUTES
// ========================

// Add to cart
app.post("/addToCart", async (req, res) => {
  const { pid, uid } = req.body;
  try {
    const addtocart = new Cart({
      order_date: Date.now(),
      pid,
      uid,
      status: "cart",
    });
    await addtocart.save();
    res.status(200).json(addtocart);
  } catch (err) {
    console.error("Error adding to cart:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Check if item is in cart
app.get("/checkCart/:uid/:pid", async (req, res) => {
  const { uid, pid } = req.params;
  try {
    const item = await Cart.findOne({
      uid,
      pid,
      $or: [{ status: "cart" }, { status: { $exists: false } }],
    });
    res.json({ inCart: Boolean(item) });
  } catch (err) {
    console.error("Error checking cart:", err);
    res.status(500).json({ inCart: false });
  }
});

// Get cart items for user
app.get("/cart/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const cartdata = await Cart.aggregate([
      {
        $match: {
          uid: id,
          $or: [{ status: "cart" }, { status: { $exists: false } }],
        },
      },
      ...cartLookupPipeline,
    ]);
    res.status(200).send(cartdata);
  } catch (err) {
    console.error("Error fetching cart:", err);
    res.status(500).send("Error fetching cart");
  }
});

// Place order
app.post("/placeOrder", async (req, res) => {
  const { id, payment_method, payment_status, order_status } = req.body;
  try {
    const isOnline =
      payment_method && payment_method.toLowerCase().includes("online");
    const defaultPaymentStatus = isOnline ? "Paid" : "Pending (COD)";

    const result = await Cart.updateMany(
      {
        uid: id,
        $or: [{ status: "cart" }, { status: { $exists: false } }],
      },
      {
        $set: {
          status: "ordered",
          order_date: Date.now(),
          payment_method: payment_method || "Cash on Delivery",
          payment_status: payment_status || defaultPaymentStatus,
          order_status: order_status || "Confirmed",
        },
      }
    );
    res.status(200).json({ message: "Order placed successfully", result });
  } catch (err) {
    console.error("Error placing order:", err);
    res.status(500).json({ message: "Error placing order" });
  }
});

// Get placed orders for a specific user (Client)
app.post("/orders", async (req, res) => {
  const { id } = req.body;
  try {
    const cartdata = await Cart.aggregate([
      {
        $match: { uid: id, status: { $ne: "cart" } },
      },
      { $sort: { order_date: -1 } },
      ...cartLookupPipeline,
    ]);
    res.status(200).send(cartdata);
  } catch (err) {
    console.error("Error fetching user orders:", err);
    res.status(500).send("Error fetching orders");
  }
});

// Complete payment for an order (Client)
app.post("/payOrder", async (req, res) => {
  const { orderId, payment_method } = req.body;
  try {
    const updated = await Cart.findByIdAndUpdate(
      orderId,
      {
        $set: {
          payment_status: "Paid",
          payment_method: payment_method || "Online (UPI / Card)",
          order_status: "Confirmed",
        },
      },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ message: "Order not found" });
    }
    res
      .status(200)
      .json({ message: "Payment recorded successfully", order: updated });
  } catch (err) {
    console.error("Error updating payment:", err);
    res.status(500).json({ message: "Error processing payment" });
  }
});

// Get all orders (Admin)
app.get("/orders", async (req, res) => {
  try {
    const cartdata = await Cart.aggregate([
      {
        $match: { status: { $ne: "cart" } },
      },
      { $sort: { order_date: -1 } },
      ...cartLookupPipeline,
    ]);
    res.status(200).send(cartdata);
  } catch (err) {
    console.error("Error fetching orders in admin:", err);
    res.status(500).send("Error fetching orders");
  }
});

// Update order status (Admin)
app.put("/updateOrderStatus/:id", async (req, res) => {
  const { id } = req.params;
  const { order_status } = req.body;
  try {
    const updated = await Cart.findByIdAndUpdate(
      id,
      { $set: { order_status } },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ message: "Order not found" });
    }
    res.status(200).json({ message: "Order status updated", order: updated });
  } catch (err) {
    console.error("Error updating order status:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Update payment status (Admin)
app.put("/updatePaymentStatus/:id", async (req, res) => {
  const { id } = req.params;
  const { payment_status } = req.body;
  try {
    const updated = await Cart.findByIdAndUpdate(
      id,
      { $set: { payment_status } },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ message: "Order not found" });
    }
    res.status(200).json({ message: "Payment status updated", order: updated });
  } catch (err) {
    console.error("Error updating payment status:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Delete cart item / order (Client & Admin)
app.delete("/Delorders/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await Cart.findByIdAndDelete(id);
    res.status(200).json({ message: "Order deleted successfully" });
  } catch (err) {
    console.error("Error deleting order:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.delete("/orders/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await Cart.findByIdAndDelete(id);
    res.status(200).json({ message: "Order deleted successfully" });
  } catch (err) {
    console.error("Error deleting order:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.listen(port, "0.0.0.0", () => {
  console.log(`GameKart Unified Backend running on port ${port}`);
});
