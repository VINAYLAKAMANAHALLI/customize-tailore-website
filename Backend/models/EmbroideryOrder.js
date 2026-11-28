import mongoose from "mongoose";

const embroideryOrderSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      unique: true,
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
    },

    workCategory: {
      type: String,
      enum: ["Embroidery", "Aari Work"],
      required: true,
      default: "Aari Work",
    },

    designNumber: {
      type: String,
      required: true,
      trim: true,
    },

    width: {
      type: Number,
      required: true,
      min: 0.5,
      max: 100,
    },

    height: {
      type: Number,
      required: true,
      min: 0.5,
      max: 100,
    },

    blouseColor: {
      type: String,
      required: true,
      trim: true,
    },

    sareeColor: {
      type: String,
      required: true,
      trim: true,
    },

    threadCombination: {
      type: String,
      default: "",
      trim: true,
    },

    price: {
      type: Number,
      required: true,
      min: 1,
    },

    advance: {
      type: Number,
      default: 0,
      min: 0,
    },

    balance: {
      type: Number,
      default: 0,
    },

    status: {
      type: String,
      enum: ["Pending", "Tracing", "Working", "Finishing", "Ready", "Delivered"],
      default: "Pending",
    },

    orderDate: {
      type: Date,
      default: Date.now,
    },

    deliveryDate: {
      type: Date,
    },

    notes: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

embroideryOrderSchema.index({ workCategory: 1 });
embroideryOrderSchema.index({ status: 1 });
embroideryOrderSchema.index({ deliveryDate: 1 });
embroideryOrderSchema.index({ designNumber: 1 });

export default mongoose.model("EmbroideryOrder", embroideryOrderSchema);
