import Review from "../models/Review.js";
import asyncHandler from "../utils/asyncHandler.js";
import AppError from "../utils/AppError.js";
import cache from "../utils/cache.js";
import { normalizePhone } from "../validators/validators.js";

/**
 * Get all approved reviews (public, cached 60s).
 */
export const getPublicReviews = asyncHandler(async (req, res) => {
  const cacheKey = "reviews:public";
  const cached = cache.get(cacheKey);
  if (cached) {
    return res.json(cached);
  }

  const reviews = await Review.find({ isApproved: true })
    .sort({ createdAt: -1 })
    .select("-phone");

  cache.set(cacheKey, reviews, 60);
  res.json(reviews);
});

/**
 * Submit a customer review (one review per phone number).
 */
export const submitReview = asyncHandler(async (req, res) => {
  const { customerName, rating, reviewText } = req.body;
  const phone = normalizePhone(req.body.phone);

  const existingReview = await Review.findOne({ phone });
  if (existingReview) {
    throw new AppError("You have already submitted a review", 400);
  }

  const review = new Review({
    customerName: customerName.trim(),
    phone,
    rating: Number(rating),
    reviewText: reviewText.trim(),
  });

  await review.save();

  res.status(201).json({
    message: "Review submitted! It will appear after admin approval.",
  });
});

/**
 * Get all reviews including unapproved (admin, optional ?status=pending|approved and ?page=&limit= pagination).
 */
export const getAllReviewsAdmin = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status === "pending") {
    filter.isApproved = false;
  } else if (req.query.status === "approved") {
    filter.isApproved = true;
  }

  if (req.query.page !== undefined) {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [reviews, total, allCount, pendingCount, approvedCount] = await Promise.all([
      Review.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Review.countDocuments(filter),
      Review.countDocuments(),
      Review.countDocuments({ isApproved: false }),
      Review.countDocuments({ isApproved: true }),
    ]);

    return res.json({
      data: reviews,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      counts: {
        all: allCount,
        pending: pendingCount,
        approved: approvedCount,
      },
    });
  }

  const reviews = await Review.find(filter).sort({ createdAt: -1 }).lean();
  res.json(reviews);
});

/**
 * Get only pending (unapproved) reviews (admin).
 */
export const getPendingReviewsAdmin = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ isApproved: false }).sort({
    createdAt: -1,
  });
  res.json(reviews);
});

/**
 * Approve a review.
 */
export const approveReview = asyncHandler(async (req, res) => {
  const review = await Review.findByIdAndUpdate(
    req.params.id,
    { isApproved: true },
    { new: true }
  );

  if (!review) {
    throw new AppError("Review not found", 404);
  }

  cache.del("reviews:");
  res.json({ message: "Review approved", review });
});

/**
 * Delete (reject) a review.
 */
export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) {
    throw new AppError("Review not found", 404);
  }

  cache.del("reviews:");
  res.json({ message: "Review deleted" });
});
