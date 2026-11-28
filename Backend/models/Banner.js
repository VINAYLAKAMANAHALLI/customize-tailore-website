import mongoose from "mongoose";

// Banners/Hero images - admin controls what shows on homepage
// Keep max 5 banners to stay lightweight
const bannerSchema = new mongoose.Schema(
  {
    imageUrl: {
      type: String,
      required: true,
    },
    publicId: {
      type: String, // Cloudinary public_id for delete
      required: true,
    },
    title: {
      type: String,
      default: "",
    },
    subtitle: {
      type: String,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    order: {
      type: Number,
      default: 0, // For controlling display order
    },
  },
  { timestamps: true }
);

bannerSchema.index({ isActive: 1 });

export default mongoose.model("Banner", bannerSchema);
