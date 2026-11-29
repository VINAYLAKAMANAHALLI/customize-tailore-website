import mongoose from "mongoose";

const settingsSchema = new mongoose.Schema(
  {
    shopName: {
      type: String,
      default: "Omkar Ladies Tailors",
    },
    tagline: {
      type: String,
      default: "Exclusive Ladies Custom Stitching & Bridal Wear",
    },
    phone: {
      type: String,
      default: "",
    },
    whatsapp: {
      type: String,
      default: "",
    },
    email: {
      type: String,
      default: "",
    },
    address: {
      type: String,
      default: "",
    },
    mapEmbedUrl: {
      type: String,
      default: "",
    },
    workingHours: {
      type: String,
      default: "Mon - Sat: 10:00 AM - 8:00 PM",
    },
    monthlyRevenueTarget: {
      type: Number,
      default: 75000,
      min: 0,
    },
    monthlyOrdersTarget: {
      type: Number,
      default: 50,
      min: 0,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Settings", settingsSchema);
