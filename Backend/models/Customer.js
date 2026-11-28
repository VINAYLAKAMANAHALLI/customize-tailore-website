import mongoose from "mongoose";

const customerSchema = new mongoose.Schema(
  {
    customerId: {
      type: String,
      unique: true,
    },

    name: {
      type: String,
      required: true,
    },

    phone: {
      type: String,
      required: true,
    },

    address: {
      type: String,
    },

    gender: {
      type: String,
      default: "Female",
    },

    measurements: {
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

customerSchema.index({ phone: 1 });

export default mongoose.model("Customer", customerSchema);