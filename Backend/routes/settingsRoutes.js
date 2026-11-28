import express from "express";
import Settings from "../models/Settings.js";
import authMiddleware from "../middleware/auth.js";

const router = express.Router();

// PUBLIC: Get shop settings (create default if none exists)
router.get("/", async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({});
    }
    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ADMIN: Update shop settings (or create if missing)
router.put("/", authMiddleware, async (req, res) => {
  try {
    const allowedFields = [
      "shopName",
      "tagline",
      "phone",
      "whatsapp",
      "email",
      "address",
      "mapEmbedUrl",
      "workingHours",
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
      settings = await Settings.findByIdAndUpdate(
        settings._id,
        updates,
        { new: true, runValidators: true }
      );
    }

    res.json({ message: "Settings updated successfully", settings });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
