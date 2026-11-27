import mongoose from "mongoose";

// Gallery images - admin uploads, public views
// Only store Cloudinary URL + publicId (for deletion) - keeps DB tiny
const gallerySchema = new mongoose.Schema(
  {
    imageUrl: {
      type: String,
      required: true,
    },
    publicId: {
      type: String, // Cloudinary public_id for delete
      required: true,
    },
    caption: {
      type: String,
      default: "",
    },
    category: {
      type: String,
      enum: ["Men", "Women", "Kids", "Bridal", "Other"],
      default: "Other",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Gallery", gallerySchema);
