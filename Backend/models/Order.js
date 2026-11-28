import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      unique: true,
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
    },

    dressType: {
      type: String,
      required: true,
    },

    workType: {
      type: String,
    },

    price: {
      type: Number,
      required: true,
    },

    advance: {
      type: Number,
      default: 0,
    },

    balance: {
      type: Number,
    },

    status: {
      type: String,
      enum: ["Pending", "Cutting", "Stitching", "Ready", "Delivered"],
      default: "Pending",
    },

    isUrgent: {
      type: Boolean,
      default: false,
    },

    lining: {
      type: Boolean,
      default: false,
    },

    piping: {
      type: Boolean,
      default: false,
    },

    padded: {
      type: Boolean,
      default: false,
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
    },
  },
  { timestamps: true }
);

export default mongoose.model("Order", orderSchema);