// src/models/Order.js
const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema(
  {
    productId:    { type: Number, required: true },
    name:         { type: String, required: true },
    brand:        { type: String },
    img:          { type: String },
    price:        { type: Number, required: true },
    mrp:          { type: Number },
    qty:          { type: Number, required: true, min: 1 },
    selectedSize:  { type: String, required: true },
    selectedColor: { type: String },
  },
  { _id: false }
);

const addressSnapshotSchema = new mongoose.Schema(
  {
    name:     { type: String, required: true },
    phone:    { type: String, required: true },
    pincode:  { type: String, required: true },
    address:  { type: String, required: true },
    locality: { type: String, default: "" },
    city:     { type: String, required: true },
    state:    { type: String, required: true },
    type:     { type: String, default: "Home" },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderId:    { type: String, unique: true, required: true }, // e.g. TSS7654321
    user:       { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    items:      [orderItemSchema],
    address:    addressSnapshotSchema,
    payment: {
      method:   { type: String, enum: ["upi", "card", "netbanking", "cod", "emi"], required: true },
      status:   { type: String, enum: ["pending", "paid", "failed"], default: "pending" },
    },
    pricing: {
      subtotal:       { type: Number, required: true },
      memberSavings:  { type: Number, default: 0 },
      shipping:       { type: Number, default: 0 },
      total:          { type: Number, required: true },
    },
    status: {
      type: String,
      enum: ["confirmed", "processing", "shipped", "delivered", "cancelled"],
      default: "confirmed",
    },
  },
  { timestamps: true }
);

// Auto-generate friendly orderId like TSS7654321
orderSchema.pre("validate", function (next) {
  if (!this.orderId) {
    this.orderId = `TSS${Math.floor(1000000 + Math.random() * 9000000)}`;
  }
  next();
});

module.exports = mongoose.model("Order", orderSchema);
