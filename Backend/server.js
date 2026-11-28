import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import errorHandler from "./middleware/errorHandler.js";

dotenv.config();

const app = express();

// Trust first proxy (load balancers / reverse proxies)
app.set("trust proxy", 1);

// Middleware
app.use(cors());
app.use(express.json());

// Cache-Control for public read endpoints (skip admin subpaths)
const PUBLIC_CACHE_PREFIXES = ["/api/banners", "/api/gallery", "/api/reviews", "/api/settings"];
app.use((req, res, next) => {
  if (
    req.method === "GET" &&
    PUBLIC_CACHE_PREFIXES.some((prefix) => req.path.startsWith(prefix)) &&
    !req.path.includes("/admin")
  ) {
    res.set("Cache-Control", "public, max-age=30, stale-while-revalidate=60");
  }
  next();
});

// Root & load-balancer health probe
app.get("/", (req, res) => {
  res.json({
    message: "Omkar Tailoring API Running",
    status: "OK",
    timestamp: new Date().toISOString(),
  });
});

app.get("/health", (req, res) => {
  const isConnected = mongoose.connection.readyState === 1;
  const payload = {
    status: isConnected ? "OK" : "DEGRADED",
    db: isConnected ? "connected" : "disconnected",
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  };
  res.status(isConnected ? 200 : 503).json(payload);
});

// ========== IMPORT ROUTES ==========
import authRoutes from "./routes/authRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import embroideryRoutes from "./routes/embroideryRoutes.js";
import galleryRoutes from "./routes/galleryRoutes.js";
import bannerRoutes from "./routes/bannerRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";

// ========== USE ROUTES ==========
app.use("/api/auth", authRoutes);           // Login/Register
app.use("/api/customers", customerRoutes);  // Admin - manage customers
app.use("/api/orders", orderRoutes);        // Admin - manage orders
app.use("/api/embroidery", embroideryRoutes); // Embroidery & Aari Work orders
app.use("/api/gallery", galleryRoutes);     // Upload/manage gallery images
app.use("/api/banners", bannerRoutes);      // Upload/manage banners
app.use("/api/reviews", reviewRoutes);      // Submit/approve reviews
app.use("/api/contact", contactRoutes);     // Contact inquiries
app.use("/api/settings", settingsRoutes);   // Public read / Admin update shop settings

// ========== ERROR HANDLER ==========
app.use(errorHandler);

// ========== DB CONNECTION & START SERVER ==========
const PORT = process.env.PORT || 5000;
let server;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB Connected");
    server = app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB Connection Error:", err.message);
  });

const gracefulShutdown = (signal) => {
  console.log(`Received ${signal}. Shutting down gracefully...`);
  const closeDatabase = () => {
    mongoose.connection
      .close()
      .then(() => {
        console.log("MongoDB connection closed.");
        process.exit(0);
      })
      .catch((err) => {
        console.error("Error closing MongoDB connection:", err.message);
        process.exit(1);
      });
  };

  if (server) {
    server.close(() => {
      console.log("HTTP server closed.");
      closeDatabase();
    });
  } else {
    closeDatabase();
  }
};

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));
