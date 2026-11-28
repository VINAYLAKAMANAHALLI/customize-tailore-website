import mongoose from "mongoose";

// Reviews - customer submits from frontend, admin approves/rejects
// No customer login needed - just name + phone for verification
const reviewSchema = new mongoose.Schema(
  {
    customerName: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    reviewText: {
      type: String,
      required: true,
      maxlength: 500, // Keep reviews short - saves DB space
    },
    isApproved: {
      type: Boolean,
      default: false, // Admin must approve before it shows on website
    },
  },
  { timestamps: true }
);

reviewSchema.index({ isApproved: 1 });

export default mongoose.model("Review", reviewSchema);
