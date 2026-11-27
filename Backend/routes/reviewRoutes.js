import express from "express";
import Review from "../models/Review.js";
import authMiddleware from "../middleware/auth.js";

const router = express.Router();


// ========== PUBLIC ROUTES ==========

// GET all approved reviews - for frontend display
router.get("/", async (req, res) => {
  try {
    const reviews = await Review.find({ isApproved: true })
      .sort({ createdAt: -1 })
      .select("-phone"); // Don't expose phone to public

    res.json(reviews);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// SUBMIT a review (customer - no login needed)
router.post("/submit", async (req, res) => {
  try {
    const { customerName, phone, rating, reviewText } = req.body;

    if (!customerName || !phone || !rating || !reviewText) {
      return res.status(400).json({
        message: "All fields are required (customerName, phone, rating, reviewText)",
      });
    }

    // Limit: one review per phone number to prevent spam (saves DB space)
    const existingReview = await Review.findOne({ phone });
    if (existingReview) {
      return res.status(400).json({
        message: "You have already submitted a review",
      });
    }

    const review = new Review({
      customerName,
      phone,
      rating,
      reviewText,
    });

    await review.save();

    res.status(201).json({
      message: "Review submitted! It will appear after admin approval.",
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// ========== ADMIN ROUTES ==========

// GET all reviews (including unapproved) - admin view
router.get("/admin/all", authMiddleware, async (req, res) => {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// GET only pending (unapproved) reviews - admin quick view
router.get("/admin/pending", authMiddleware, async (req, res) => {
  try {
    const reviews = await Review.find({ isApproved: false }).sort({
      createdAt: -1,
    });

    res.json(reviews);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// APPROVE a review
router.patch("/:id/approve", authMiddleware, async (req, res) => {
  try {
    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { isApproved: true },
      { new: true }
    );

    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    res.json({ message: "Review approved", review });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// REJECT (delete) a review
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);

    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    res.json({ message: "Review deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
