const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const { User, Product, Register, Cart } = require("./userModel.cjs");
const multer = require("multer");
const path = require("path");
const app = express();
app.use(cors());

app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
const port = 5000;

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "uploads"));
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname.toLocaleLowerCase());
  },
});

const upload = multer({ storage });

mongoose
  .connect("mongodb://localhost:27017/dbProject")
  .then(() => {
    console.log("Connected to MongoDB");
  })
  .catch((err) => {
    console.error("Error connecting to MongoDB:", err);
  });

// User login
app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email, password });
    if (user) {
      const id = user._id;
      res.json({ message: "Login successful", id });
    } else {
      res.status(401).json({ message: "Invalid email or password" });
    }
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});
// Get all users
app.get("/users", async (req, res) => {
  try {
    const users = await Register.find();
    res.json(users);
  } catch (err) {
    console.error("Error fetching users:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});
// Get all orders (non-cart items, sorted newest first)
app.get("/orders", async (req, res) => {
  try {
    const cartdata = await Cart.aggregate([
      {
        $match: { status: { $ne: "cart" } },
      },
      { $sort: { order_date: -1 } },
      {
        // Convert string fields to ObjectId safely for lookup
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

// Delete order (Admin)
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

// Add a new product
app.post("/products", upload.single("pimg"), async (req, res) => {
  //   console.log("Body:", req.body);
  //   console.log("File:", req.file);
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
    console.log(err);
    res.status(500).json({ message: "Internal server error" });
  }
});
// Get all products
app.get("/getProducts", async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    console.error("Error fetching products:", err);
  }
});
// Get a single product
app.get("/getProducts/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: "Product not found" });
    }
  } catch (err) {
    console.error("Error fetching products:", err);
  }
});
// Update a product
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
// Delete a product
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

app.listen(port, () => {
  console.log(`Server is running on ${port}`);
});
