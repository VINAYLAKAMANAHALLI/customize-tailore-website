import Banner from "../models/Banner.js";
import cloudinary from "../config/cloudinary.js";
import asyncHandler from "../utils/asyncHandler.js";
import AppError from "../utils/AppError.js";
import cache from "../utils/cache.js";

/**
 * Get all active banners (public, cached 60s).
 */
export const getPublicBanners = asyncHandler(async (req, res) => {
  const cacheKey = "banners:public";
  const cached = cache.get(cacheKey);
  if (cached) {
    return res.json(cached);
  }

  const banners = await Banner.find({ isActive: true })
    .sort({ order: 1 })
    .select("-publicId");

  cache.set(cacheKey, banners, 60);
  res.json(banners);
});

/**
 * Get all banners including inactive (admin).
 */
export const getAllBannersAdmin = asyncHandler(async (req, res) => {
  const banners = await Banner.find().sort({ order: 1 });
  res.json(banners);
});

/**
 * Upload a new banner (max 5 banners).
 */
export const uploadBanner = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError("No image file provided", 400);
  }

  const count = await Banner.countDocuments();
  if (count >= 5) {
    throw new AppError(
      "Maximum 5 banners allowed. Delete one before adding new.",
      400
    );
  }

  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "omkar-tailoring/banners",
        transformation: [
          { width: 1920, height: 800, crop: "fill" },
          { quality: "auto", fetch_format: "auto" },
        ],
      },
      (error, uploadResult) => {
        if (error) reject(error);
        else resolve(uploadResult);
      }
    );
    stream.end(req.file.buffer);
  });

  const banner = new Banner({
    imageUrl: result.secure_url,
    publicId: result.public_id,
    title: req.body.title || "",
    subtitle: req.body.subtitle || "",
    order: count + 1,
  });

  await banner.save();
  cache.del("banners:");

  res.status(201).json({
    message: "Banner uploaded successfully",
    banner,
  });
});

/**
 * Update banner details.
 */
export const updateBanner = asyncHandler(async (req, res) => {
  const { title, subtitle, order, isActive } = req.body;

  const banner = await Banner.findByIdAndUpdate(
    req.params.id,
    { title, subtitle, order, isActive },
    { new: true, runValidators: true }
  );

  if (!banner) {
    throw new AppError("Banner not found", 404);
  }

  cache.del("banners:");
  res.json({ message: "Banner updated", banner });
});

/**
 * Toggle banner active/inactive.
 */
export const toggleBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findById(req.params.id);
  if (!banner) {
    throw new AppError("Banner not found", 404);
  }

  banner.isActive = !banner.isActive;
  await banner.save();
  cache.del("banners:");

  res.json({
    message: `Banner ${banner.isActive ? "activated" : "deactivated"}`,
    banner,
  });
});

/**
 * Delete banner from Cloudinary and DB.
 */
export const deleteBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findById(req.params.id);
  if (!banner) {
    throw new AppError("Banner not found", 404);
  }

  await cloudinary.uploader.destroy(banner.publicId);
  await Banner.findByIdAndDelete(req.params.id);
  cache.del("banners:");

  res.json({ message: "Banner deleted successfully" });
});
