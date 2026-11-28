import express from "express";
import {
  getPublicReviews,
  submitReview,
  getAllReviewsAdmin,
  getPendingReviewsAdmin,
  approveReview,
  deleteReview,
} from "../controllers/reviewController.js";
import authMiddleware from "../middleware/auth.js";
import { reviewRateLimiter } from "../middleware/rateLimiter.js";
import validate from "../middleware/validate.js";
import { validateReview } from "../validators/validators.js";

const router = express.Router();

// Public routes
router.get("/", getPublicReviews);
router.post("/submit", reviewRateLimiter, validate(validateReview), submitReview);

// Admin routes
router.get("/admin/all", authMiddleware, getAllReviewsAdmin);
router.get("/admin/pending", authMiddleware, getPendingReviewsAdmin);
router.patch("/:id/approve", authMiddleware, approveReview);
router.delete("/:id", authMiddleware, deleteReview);

export default router;
