import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get("/", (req, res) => {
  res.json({
    message: "Omkar Tailoring API Running",
    status: "OK",
    timestamp: new Date().toISOString(),
  });
});

// ========== IMPORT ROUTES ==========
import authRoutes from "./routes/authRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import galleryRoutes from "./routes/galleryRoutes.js";
import bannerRoutes from "./routes/bannerRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";

// ========== USE ROUTES ==========
app.use("/api/auth", authRoutes);           // Login/Register
app.use("/api/customers", customerRoutes);  // Admin - manage customers
app.use("/api/orders", orderRoutes);        // Admin - manage orders
app.use("/api/gallery", galleryRoutes);     // Upload/manage gallery images
app.use("/api/banners", bannerRoutes);      // Upload/manage banners
app.use("/api/reviews", reviewRoutes);      // Submit/approve reviews
app.use("/api/contact", contactRoutes);     // Contact inquiries
app.use("/api/settings", settingsRoutes);   // Public read / Admin update shop settings

// ========== ERROR HANDLER ==========
app.use((err, req, res, next) => {
  if (err.name === "MulterError") {
    return res.status(400).json({ message: err.message });
  }
  console.error(err.stack);
  res.status(err.status || 500).json({
    message: err.message || "Something went wrong!",
  });
});

// ========== DB CONNECTION & START SERVER ==========
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB Connected");
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB Connection Error:", err.message);
  });
