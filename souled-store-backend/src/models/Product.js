// src/models/Product.js
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    // Numeric ID matches frontend products array (used in cart key, URLs /product/:id)
    id: {
      type: Number,
      required: true,
      unique: true,
    },
    name:     { type: String, required: true, trim: true },
    brand:    { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true, index: true },
    price:    { type: Number, required: true, min: 0 },
    mrp:      { type: Number, required: true, min: 0 },
    img:      { type: String, required: true },
    badge:    { type: String, default: "" },
    sizes:    [{ type: String }],
    colors:   [{ type: String }],
    rating:   { type: Number, min: 0, max: 5, default: 0 },
    reviews:  { type: Number, default: 0 },
    desc:     { type: String, default: "" },
    tags:     [{ type: String }],
    fit:      { type: String, default: "" },
    fabric:   { type: String, default: "" },
    inStock:  { type: Boolean, default: true },
  },
  { timestamps: true }
);

productSchema.index({ category: 1, price: 1 });
productSchema.index({ tags: 1 });
productSchema.index({ name: "text", brand: "text", desc: "text" });

module.exports = mongoose.model("Product", productSchema);
