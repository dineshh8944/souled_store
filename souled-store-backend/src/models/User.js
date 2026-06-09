// src/models/User.js
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const addressSchema = new mongoose.Schema(
  {
    name:     { type: String, required: true, trim: true },
    phone:    { type: String, required: true, match: /^\d{10}$/ },
    pincode:  { type: String, required: true, match: /^\d{6}$/ },
    address:  { type: String, required: true, trim: true },
    locality: { type: String, trim: true, default: "" },
    city:     { type: String, required: true, trim: true },
    state:    { type: String, required: true, trim: true },
    type:     { type: String, enum: ["Home", "Work", "Other"], default: "Home" },
    isDefault:{ type: Boolean, default: false },
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [80, "Name must be at most 80 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      select: false, // NEVER returned in queries by default
    },
    phone: {
      type: String,
      default: "",
      match: [/^(\d{10})?$/, "Enter valid 10-digit mobile"],
    },
    // Wishlist stores product IDs (synced from frontend CartContext)
    wishlist: [{ type: Number }], // product.id is numeric in the frontend
    addresses: [addressSchema],
    refreshTokens: {
      type: [String],
      select: false, // never expose stored tokens
    },
    isActive: { type: Boolean, default: true },
    passwordChangedAt: { type: Date, select: false },
  },
  { timestamps: true }
);

// ── Hash password before save ─────────────────────────────────────────────────
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  if (!this.isNew) this.passwordChangedAt = Date.now() - 1000;
  next();
});

// ── Instance method: compare plain text vs hash ───────────────────────────────
userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

// ── Instance method: was password changed after JWT was issued? ───────────────
userSchema.methods.passwordChangedAfter = function (jwtTimestamp) {
  if (this.passwordChangedAt) {
    const changedAt = Math.floor(this.passwordChangedAt.getTime() / 1000);
    return changedAt > jwtTimestamp;
  }
  return false;
};

// ── Remove sensitive fields from JSON responses ───────────────────────────────
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.refreshTokens;
  delete obj.passwordChangedAt;
  delete obj.__v;
  return obj;
};

module.exports = mongoose.model("User", userSchema);
