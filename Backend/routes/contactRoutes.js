import express from "express";
import {
  submitContact,
  getAllContactsAdmin,
  getUnreadCount,
  markAsRead,
  deleteContact,
} from "../controllers/contactController.js";
import authMiddleware from "../middleware/auth.js";
import { contactRateLimiter } from "../middleware/rateLimiter.js";
import validate from "../middleware/validate.js";
import { validateContact } from "../validators/validators.js";

const router = express.Router();

// Public route
router.post("/submit", contactRateLimiter, validate(validateContact), submitContact);

// Admin routes
router.get("/admin/all", authMiddleware, getAllContactsAdmin);
router.get("/admin/unread-count", authMiddleware, getUnreadCount);
router.patch("/:id/read", authMiddleware, markAsRead);
router.delete("/:id", authMiddleware, deleteContact);

export default router;
