import express from "express";
import Gallery from "../models/Gallery.js";
import cloudinary from "../config/cloudinary.js";
import upload from "../config/multer.js";
import authMiddleware from "../middleware/auth.js";

const router = express.Router();


// ========== PUBLIC ROUTES (no login needed) ==========

// GET all active gallery images - for frontend display
router.get("/", async (req, res) => {
  try {
    const { category } = req.query; // Optional filter: ?category=Men
    const filter = { isActive: true };

    if (category) {
      filter.category = category;
    }

    const images = await Gallery.find(filter)
      .sort({ createdAt: -1 })
      .select("-publicId"); // Don't expose Cloudinary ID to public

    res.json(images);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// ========== ADMIN ROUTES (login required) ==========

// GET all gallery images (including inactive) - admin view
router.get("/admin/all", authMiddleware, async (req, res) => {
  try {
    const images = await Gallery.find().sort({ createdAt: -1 });
    res.json(images);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// UPLOAD gallery image
router.post("/upload", authMiddleware, upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No image file provided" });
    }

    // Upload to Cloudinary from buffer
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "omkar-tailoring/gallery",
          transformation: [
            { width: 800, height: 800, crop: "limit" }, // Resize to save space
            { quality: "auto", fetch_format: "auto" },  // Auto optimize
          ],
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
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

    res.status(201).json({
      message: "Image uploaded successfully",
      gallery,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// TOGGLE active/inactive
router.patch("/:id/toggle", authMiddleware, async (req, res) => {
  try {
    const image = await Gallery.findById(req.params.id);

    if (!image) {
      return res.status(404).json({ message: "Image not found" });
    }

    image.isActive = !image.isActive;
    await image.save();

    res.json({
      message: `Image ${image.isActive ? "activated" : "deactivated"}`,
      gallery: image,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// UPDATE caption/category
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const { caption, category } = req.body;

    const image = await Gallery.findByIdAndUpdate(
      req.params.id,
      { caption, category },
      { new: true }
    );

    if (!image) {
      return res.status(404).json({ message: "Image not found" });
    }

    res.json({ message: "Image updated", gallery: image });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// DELETE gallery image (also removes from Cloudinary)
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const image = await Gallery.findById(req.params.id);

    if (!image) {
      return res.status(404).json({ message: "Image not found" });
    }

    // Delete from Cloudinary
    await cloudinary.uploader.destroy(image.publicId);

    // Delete from DB
    await Gallery.findByIdAndDelete(req.params.id);

    res.json({ message: "Image deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
