import Gallery from "../models/Gallery.js";
import cloudinary from "../config/cloudinary.js";
import asyncHandler from "../utils/asyncHandler.js";
import AppError from "../utils/AppError.js";
import cache from "../utils/cache.js";

/**
 * Get all active gallery images (public, cached 60s).
 */
export const getPublicGallery = asyncHandler(async (req, res) => {
  const { category } = req.query;
  const cacheKey = `gallery:public:${category || "all"}`;
  const cached = cache.get(cacheKey);
  if (cached) {
    return res.json(cached);
  }

  const filter = { isActive: true };
  if (category) {
    filter.category = category;
  }

  const images = await Gallery.find(filter)
    .sort({ createdAt: -1 })
    .select("-publicId");

  cache.set(cacheKey, images, 60);
  res.json(images);
});

/**
 * Get all gallery images including inactive (admin).
 */
export const getAllGalleryAdmin = asyncHandler(async (req, res) => {
  const images = await Gallery.find().sort({ createdAt: -1 });
  res.json(images);
});

/**
 * Upload a new gallery image to Cloudinary.
 */
export const uploadGalleryImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError("No image file provided", 400);
  }

  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "omkar-tailoring/gallery",
        transformation: [
          { width: 800, height: 800, crop: "limit" },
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

  const gallery = new Gallery({
    imageUrl: result.secure_url,
    publicId: result.public_id,
    caption: req.body.caption || "",
    category: req.body.category || "Other",
  });

  await gallery.save();
  cache.del("gallery:");

  res.status(201).json({
    message: "Image uploaded successfully",
    gallery,
  });
});

/**
 * Toggle gallery image active/inactive.
 */
export const toggleGalleryImage = asyncHandler(async (req, res) => {
  const image = await Gallery.findById(req.params.id);
  if (!image) {
    throw new AppError("Image not found", 404);
  }

  image.isActive = !image.isActive;
  await image.save();
  cache.del("gallery:");

  res.json({
    message: `Image ${image.isActive ? "activated" : "deactivated"}`,
    gallery: image,
  });
});

/**
 * Update gallery image caption/category.
 */
export const updateGalleryImage = asyncHandler(async (req, res) => {
  const { caption, category } = req.body;

  const image = await Gallery.findByIdAndUpdate(
    req.params.id,
    { caption, category },
    { new: true, runValidators: true }
  );

  if (!image) {
    throw new AppError("Image not found", 404);
  }

  cache.del("gallery:");
  res.json({ message: "Image updated", gallery: image });
});

/**
 * Delete gallery image from Cloudinary and DB.
 */
export const deleteGalleryImage = asyncHandler(async (req, res) => {
  const image = await Gallery.findById(req.params.id);
  if (!image) {
    throw new AppError("Image not found", 404);
  }

  await cloudinary.uploader.destroy(image.publicId);
  await Gallery.findByIdAndDelete(req.params.id);
  cache.del("gallery:");

  res.json({ message: "Image deleted successfully" });
});
