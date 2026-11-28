import express from "express";
import {
  getPublicGallery,
  getAllGalleryAdmin,
  uploadGalleryImage,
  toggleGalleryImage,
  updateGalleryImage,
  deleteGalleryImage,
} from "../controllers/galleryController.js";
import upload from "../config/multer.js";
import authMiddleware from "../middleware/auth.js";

const router = express.Router();

// Public routes
router.get("/", getPublicGallery);

// Admin routes
router.get("/admin/all", authMiddleware, getAllGalleryAdmin);
router.post("/upload", authMiddleware, upload.single("image"), uploadGalleryImage);
router.patch("/:id/toggle", authMiddleware, toggleGalleryImage);
router.put("/:id", authMiddleware, updateGalleryImage);
router.delete("/:id", authMiddleware, deleteGalleryImage);

export default router;
