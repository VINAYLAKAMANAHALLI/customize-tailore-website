import express from "express";
import {
  getPublicBanners,
  getAllBannersAdmin,
  uploadBanner,
  updateBanner,
  toggleBanner,
  deleteBanner,
} from "../controllers/bannerController.js";
import upload from "../config/multer.js";
import authMiddleware from "../middleware/auth.js";

const router = express.Router();

// Public routes
router.get("/", getPublicBanners);

// Admin routes
router.get("/admin/all", authMiddleware, getAllBannersAdmin);
router.post("/upload", authMiddleware, upload.single("image"), uploadBanner);
router.put("/:id", authMiddleware, updateBanner);
router.patch("/:id/toggle", authMiddleware, toggleBanner);
router.delete("/:id", authMiddleware, deleteBanner);

export default router;
