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

    embroideryDetails: {
      designNumber: { type: String, default: "" },
      width: { type: String, default: "" },
      height: { type: String, default: "" },
      blouseColor: { type: String, default: "" },
      sareeColor: { type: String, default: "" },
      threadCombination: { type: String, default: "" },
    },

    measurementsSnapshot: {
      blouseLength: { type: String, default: "" },
      chest: { type: String, default: "" },
      waist: { type: String, default: "" },
      shoulder: { type: String, default: "" },
      sleeveLength: { type: String, default: "" },
      armhole: { type: String, default: "" },
      frontNeck: { type: String, default: "" },
      backNeck: { type: String, default: "" },
      kurtiLength: { type: String, default: "" },
      hip: { type: String, default: "" },
      salwarLength: { type: String, default: "" },
      notes: { type: String, default: "" },
    },
  },
  { timestamps: true }
);

orderSchema.index({ status: 1 });
orderSchema.index({ deliveryDate: 1 });

export default mongoose.model("Order", orderSchema);