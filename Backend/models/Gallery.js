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
      enum: [
        "Blouse",
        "Bridal",
        "Kurti",
        "Salwar Suit",
        "Lehenga",
        "Saree",
        "Gown",
        "Other",
      ],
      default: "Blouse",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

gallerySchema.index({ isActive: 1 });

export default mongoose.model("Gallery", gallerySchema);
