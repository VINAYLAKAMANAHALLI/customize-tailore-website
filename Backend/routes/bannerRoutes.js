import express from "express";
import Banner from "../models/Banner.js";
import cloudinary from "../config/cloudinary.js";
import upload from "../config/multer.js";
import authMiddleware from "../middleware/auth.js";

const router = express.Router();


// ========== PUBLIC ROUTES ==========

// GET all active banners - for homepage hero section
router.get("/", async (req, res) => {
  try {
    const banners = await Banner.find({ isActive: true })
      .sort({ order: 1 })
      .select("-publicId");

    res.json(banners);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// ========== ADMIN ROUTES ==========

// GET all banners (including inactive) - admin view
router.get("/admin/all", authMiddleware, async (req, res) => {
  try {
    const banners = await Banner.find().sort({ order: 1 });
    res.json(banners);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// UPLOAD banner
router.post("/upload", authMiddleware, upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No image file provided" });
    }

    // Limit to 5 banners max (free tier friendly)
    const count = await Banner.countDocuments();
    if (count >= 5) {
      return res.status(400).json({
        message: "Maximum 5 banners allowed. Delete one before adding new.",
      });
    }

    // Upload to Cloudinary
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "omkar-tailoring/banners",
          transformation: [
            { width: 1920, height: 800, crop: "fill" }, // Banner aspect ratio
            { quality: "auto", fetch_format: "auto" },
          ],
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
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

    res.status(201).json({
      message: "Banner uploaded successfully",
      banner,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// UPDATE banner (title, subtitle, order, isActive)
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const { title, subtitle, order, isActive } = req.body;

    const banner = await Banner.findByIdAndUpdate(
      req.params.id,
      { title, subtitle, order, isActive },
      { new: true }
    );

    if (!banner) {
      return res.status(404).json({ message: "Banner not found" });
    }

    res.json({ message: "Banner updated", banner });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// TOGGLE active/inactive
router.patch("/:id/toggle", authMiddleware, async (req, res) => {
  try {
    const banner = await Banner.findById(req.params.id);

    if (!banner) {
      return res.status(404).json({ message: "Banner not found" });
    }

    banner.isActive = !banner.isActive;
    await banner.save();

    res.json({
      message: `Banner ${banner.isActive ? "activated" : "deactivated"}`,
      banner,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// DELETE banner
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const banner = await Banner.findById(req.params.id);

    if (!banner) {
      return res.status(404).json({ message: "Banner not found" });
    }

    // Delete from Cloudinary
    await cloudinary.uploader.destroy(banner.publicId);

    // Delete from DB
    await Banner.findByIdAndDelete(req.params.id);

    res.json({ message: "Banner deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
