import Contact from "../models/Contact.js";
import asyncHandler from "../utils/asyncHandler.js";
import AppError from "../utils/AppError.js";
import { normalizePhone } from "../validators/validators.js";

/**
 * Submit a contact inquiry (public).
 */
export const submitContact = asyncHandler(async (req, res) => {
  const { name, message } = req.body;
  const phone = normalizePhone(req.body.phone);

  const contact = new Contact({
    name: name.trim(),
    phone,
    message: message.trim(),
  });
  await contact.save();

  res.status(201).json({
    message: "Inquiry submitted successfully! We will contact you soon.",
  });
});

/**
 * Get all inquiries (admin, optional ?unreadOnly=true and ?page=&limit= pagination).
 */
export const getAllContactsAdmin = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.unreadOnly === "true") {
    filter.isRead = false;
  }

  if (req.query.page !== undefined) {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [contacts, total] = await Promise.all([
      Contact.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Contact.countDocuments(filter),
    ]);

    return res.json({
      data: contacts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  }

  const contacts = await Contact.find(filter).sort({ createdAt: -1 }).lean();
  res.json(contacts);
});

/**
 * Get unread inquiries count (admin).
 */
export const getUnreadCount = asyncHandler(async (req, res) => {
  const count = await Contact.countDocuments({ isRead: false });
  res.json({ unreadCount: count });
});

/**
 * Mark an inquiry as read (admin).
 */
export const markAsRead = asyncHandler(async (req, res) => {
  const contact = await Contact.findByIdAndUpdate(
    req.params.id,
    { isRead: true },
    { new: true }
  );

  if (!contact) {
    throw new AppError("Inquiry not found", 404);
  }

  res.json({ message: "Marked as read", contact });
});

/**
 * Delete an inquiry (admin).
 */
export const deleteContact = asyncHandler(async (req, res) => {
  const contact = await Contact.findByIdAndDelete(req.params.id);
  if (!contact) {
    throw new AppError("Inquiry not found", 404);
  }
  res.json({ message: "Inquiry deleted" });
});
