const mongoose = require("mongoose");
const { Admin, Product, Register } = require("./userModel.cjs");

const mongoUri =
  process.env.MONGO_URI ||
  process.env.MONGODB_URI ||
  "mongodb://localhost:27017/dbProject";

const gamingProducts = [
  {
    pname: "HyperX Cloud Pro Headset",
    pimg: "headphone-pro.jpg",
    description:
      "Premium wireless gaming headset with 7.1 surround sound, noise-cancelling mic, memory foam cushions, and 30-hour battery life. Built for marathon sessions.",
    price: 4999,
  },
  {
    pname: '34" Curved Gaming Monitor',
    pimg: "curved-monitor.jpg",
    description:
      "Ultra-wide 34-inch curved QHD display with 165Hz refresh rate, 1ms response time, HDR400 support, and AMD FreeSync Premium for tear-free visuals.",
    price: 28999,
  },
  {
    pname: "PlayStation 5 Console (Disc Edition)",
    pimg: "console-ps5.jpg",
    description:
      "[SPECIAL CONSOLE OFFER - SAVE ₹2,000] Next-gen PlayStation 5 console with ultra-fast 1TB SSD, ray tracing, 4K/120fps output, DualSense wireless controller with adaptive triggers, and tempest 3D audio. Ready for GTA 6.",
    price: 47999,
  },
  {
    pname: "PlayStation 5 + GTA VI Next-Gen Combo Bundle",
    pimg: "ps5-gta6-combo.jpg",
    description:
      "[SPECIAL MEGA COMBO - SAVE ₹5,000] Sony PlayStation 5 1TB SSD Console bundled with Grand Theft Auto VI (GTA 6) Day-One Edition physical disc, DualSense Wireless Controller, Vice City neon skin decal, and exclusive preorder bonuses!",
    price: 52999,
  },
  {
    pname: "Grand Theft Auto VI (GTA 6) - PS5 Edition",
    pimg: "gta6-game.jpg",
    description:
      "[SPECIAL LAUNCH OFFER - 21% OFF] Welcome to Leonida & Vice City with Lucia and Jason in the biggest next-gen blockbuster. Ultra-realistic 4K 60FPS ray tracing, 3D audio, and immersive DualSense haptics.",
    price: 5499,
  },
  {
    pname: "Xbox Series X",
    pimg: "xbox-series-x.jpg",
    description:
      "The most powerful Xbox ever built. 12 teraflops of GPU power, 4K gaming at 120fps, Quick Resume, and backwards compatibility with thousands of games.",
    price: 49990,
  },
  {
    pname: "RGB Mechanical Keyboard",
    pimg: "keyboard-mechanical.jpg",
    description:
      "Full-size mechanical gaming keyboard with Cherry MX switches, per-key RGB backlighting, aluminum frame, macro keys, and USB passthrough.",
    price: 7499,
  },
  {
    pname: "Stealth Wireless Gaming Mouse",
    pimg: "mouse-wireless.jpg",
    description:
      "Ultra-lightweight 58g wireless gaming mouse with 26,000 DPI optical sensor, optical switches, and 90-hour battery life.",
    price: 3999,
  },
  {
    pname: "Titan Pro Gaming Chair",
    pimg: "gaming-chair.jpg",
    description:
      "Ergonomic racing-style gaming chair with memory foam lumbar pillow, 4D armrests, reclining backrest, and breathable PU leather.",
    price: 18999,
  },
  {
    pname: "Elite Pro Controller",
    pimg: "controller-rgb.jpg",
    description:
      "Pro-grade wireless controller with back paddles, adjustable triggers, interchangeable thumbsticks, RGB lighting, and Hall-effect joysticks.",
    price: 5999,
  },
  {
    pname: "Stream Deck Controller",
    pimg: "stream-deck.jpg",
    description:
      "15-key LCD macro pad for streamers and creators. One-touch scene switches, media controls, app launches, and customizable animated icons.",
    price: 12999,
  },
];

async function seedDatabase({ disconnect = false } = {}) {
  if (disconnect) {
    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB for seeding...");
  }

  for (const prod of gamingProducts) {
    await Product.updateOne(
      { pname: prod.pname },
      { $setOnInsert: prod },
      { upsert: true }
    );
  }
  console.log(`Ensured ${gamingProducts.length} products exist.`);

  await Admin.updateOne(
    { email: "admin@gamekart.com" },
    {
      $setOnInsert: {
        name: "Admin",
        email: "admin@gamekart.com",
        password: "admin",
      },
    },
    { upsert: true }
  );
  console.log("Ensured default admin account (admin@gamekart.com / admin).");

  await Register.updateOne(
    { email: "abc@gmail.com" },
    {
      $setOnInsert: {
        name: "Demo Gamer",
        email: "abc@gmail.com",
        password: "123",
        gender: "Male",
        city: "Surat",
        profile: null,
      },
    },
    { upsert: true }
  );
  console.log("Ensured demo customer account (abc@gmail.com / 123).");

  if (disconnect) {
    await mongoose.disconnect();
    console.log("Seed completed successfully!");
  }
}

if (require.main === module) {
  seedDatabase({ disconnect: true }).catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  });
}

module.exports = { seedDatabase };
