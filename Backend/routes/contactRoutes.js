import express from "express";
import Contact from "../models/Contact.js";
import authMiddleware from "../middleware/auth.js";

const router = express.Router();


// ========== PUBLIC ROUTE ==========

// SUBMIT contact inquiry (customer - no login needed)
router.post("/submit", async (req, res) => {
  try {
    const { name, phone, message } = req.body;

    if (!name || !phone || !message) {
      return res.status(400).json({
        message: "All fields are required (name, phone, message)",
      });
    }

    const contact = new Contact({ name, phone, message });
    await contact.save();

    res.status(201).json({
      message: "Inquiry submitted successfully! We will contact you soon.",
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// ========== ADMIN ROUTES ==========

// GET all inquiries
router.get("/admin/all", authMiddleware, async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 });
    res.json(contacts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// GET unread inquiries count - for dashboard notification badge
router.get("/admin/unread-count", authMiddleware, async (req, res) => {
  try {
    const count = await Contact.countDocuments({ isRead: false });
    res.json({ unreadCount: count });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// MARK as read
router.patch("/:id/read", authMiddleware, async (req, res) => {
  try {
    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true }
    );

    if (!contact) {
      return res.status(404).json({ message: "Inquiry not found" });
    }

    res.json({ message: "Marked as read", contact });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// DELETE inquiry
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const contact = await Contact.findByIdAndDelete(req.params.id);

    if (!contact) {
      return res.status(404).json({ message: "Inquiry not found" });
    }

    res.json({ message: "Inquiry deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
