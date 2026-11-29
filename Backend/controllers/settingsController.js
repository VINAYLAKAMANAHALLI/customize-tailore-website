import Settings from "../models/Settings.js";
import asyncHandler from "../utils/asyncHandler.js";
import cache from "../utils/cache.js";

/**
 * Get shop settings (public, cached 120s). Creates default if missing.
 */
export const getSettings = asyncHandler(async (req, res) => {
  const cacheKey = "settings:public";
  const cached = cache.get(cacheKey);
  if (cached) {
    return res.json(cached);
  }

  let settings = await Settings.findOne();
  if (!settings) {
    settings = await Settings.create({});
  }

  cache.set(cacheKey, settings, 120);
  res.json(settings);
});

/**
 * Update shop settings (admin).
 */
export const updateSettings = asyncHandler(async (req, res) => {
  const allowedFields = [
    "shopName",
    "tagline",
    "phone",
    "whatsapp",
    "email",
    "address",
    "mapEmbedUrl",
    "workingHours",
    "monthlyRevenueTarget",
    "monthlyOrdersTarget",
  ];
  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  let settings = await Settings.findOne();
  if (!settings) {
    settings = await Settings.create(updates);
  } else {
    settings = await Settings.findByIdAndUpdate(settings._id, updates, {
      new: true,
      runValidators: true,
    });
  }

  cache.del("settings:");
  res.json({ message: "Settings updated successfully", settings });
});
