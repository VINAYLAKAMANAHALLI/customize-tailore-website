import mongoose from "mongoose";

// Contact/Inquiry - customer submits from frontend, admin views in dashboard
const contactSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
      maxlength: 500,
    },
    isRead: {
      type: Boolean,
      default: false, // Admin marks as read
    },
  },
  { timestamps: true }
);

export default mongoose.model("Contact", contactSchema);
