// src/controllers/userController.js
const User = require("../models/User");
const { sendSuccess, sendError } = require("../utils/response");

// ─── GET /api/user/profile ────────────────────────────────────────────────────
exports.getProfile = async (req, res) => {
  return sendSuccess(res, { user: req.user });
};

// ─── PUT /api/user/profile ────────────────────────────────────────────────────
exports.updateProfile = async (req, res, next) => {
  try {
    const allowed = ["name", "phone"];
    const updates = {};
    allowed.forEach((key) => {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    });

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    return sendSuccess(res, { user }, "Profile updated.");
  } catch (err) {
    next(err);
  }
};

// ─── PUT /api/user/change-password ────────────────────────────────────────────
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select("+password +refreshTokens");
    if (!user) return sendError(res, "User not found.", 404);

    const match = await user.comparePassword(currentPassword);
    if (!match) return sendError(res, "Current password is incorrect.", 401);

    user.password = newPassword;
    // Invalidate all refresh tokens on password change → forces re-login on other devices
    user.refreshTokens = [];
    await user.save();

    return sendSuccess(res, {}, "Password changed. Please log in again.");
  } catch (err) {
    next(err);
  }
};

// ══════════════════════════════════════════════════════════════════════════════
//  ADDRESSES
// ══════════════════════════════════════════════════════════════════════════════

// ─── GET /api/user/addresses ──────────────────────────────────────────────────
exports.getAddresses = async (req, res) => {
  return sendSuccess(res, { addresses: req.user.addresses || [] });
};

// ─── POST /api/user/addresses ─────────────────────────────────────────────────
exports.addAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const { name, phone, pincode, address, locality, city, state, type, isDefault } = req.body;

    if (isDefault) {
      // Unset existing default
      user.addresses.forEach((a) => { a.isDefault = false; });
    }

    user.addresses.push({ name, phone, pincode, address, locality, city, state, type, isDefault: !!isDefault });
    await user.save();

    return sendSuccess(res, { addresses: user.addresses }, "Address added.", 201);
  } catch (err) {
    next(err);
  }
};

// ─── PUT /api/user/addresses/:addrId ─────────────────────────────────────────
exports.updateAddress = async (req, res, next) => {
  try {
    const user  = await User.findById(req.user._id);
    const addr  = user.addresses.id(req.params.addrId);
    if (!addr) return sendError(res, "Address not found.", 404);

    const fields = ["name", "phone", "pincode", "address", "locality", "city", "state", "type", "isDefault"];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) addr[f] = req.body[f];
    });

    if (req.body.isDefault) {
      user.addresses.forEach((a) => {
        if (a._id.toString() !== req.params.addrId) a.isDefault = false;
      });
    }

    await user.save();
    return sendSuccess(res, { addresses: user.addresses }, "Address updated.");
  } catch (err) {
    next(err);
  }
};

// ─── DELETE /api/user/addresses/:addrId ──────────────────────────────────────
exports.deleteAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const addr = user.addresses.id(req.params.addrId);
    if (!addr) return sendError(res, "Address not found.", 404);

    addr.deleteOne();
    await user.save();
    return sendSuccess(res, { addresses: user.addresses }, "Address deleted.");
  } catch (err) {
    next(err);
  }
};

// ══════════════════════════════════════════════════════════════════════════════
//  WISHLIST  (syncs frontend CartContext wishlist → DB)
// ══════════════════════════════════════════════════════════════════════════════

// ─── GET /api/user/wishlist ───────────────────────────────────────────────────
exports.getWishlist = async (req, res) => {
  return sendSuccess(res, { wishlist: req.user.wishlist || [] });
};

// ─── POST /api/user/wishlist/sync ─────────────────────────────────────────────
// Body: { wishlist: [1, 4, 7] }  — full product id array from CartContext
exports.syncWishlist = async (req, res, next) => {
  try {
    const { wishlist } = req.body;
    if (!Array.isArray(wishlist)) return sendError(res, "wishlist must be an array.", 400);

    const sanitised = wishlist
      .map(Number)
      .filter((n) => Number.isInteger(n) && n > 0);

    await User.findByIdAndUpdate(req.user._id, { wishlist: sanitised });
    return sendSuccess(res, { wishlist: sanitised }, "Wishlist synced.");
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/user/wishlist/toggle ───────────────────────────────────────────
// Body: { productId: 4 }
exports.toggleWishlistItem = async (req, res, next) => {
  try {
    const productId = Number(req.body.productId);
    if (!productId) return sendError(res, "productId required.", 400);

    const user = await User.findById(req.user._id);
    const idx  = user.wishlist.indexOf(productId);
    let action;

    if (idx === -1) {
      user.wishlist.push(productId);
      action = "added";
    } else {
      user.wishlist.splice(idx, 1);
      action = "removed";
    }

    await user.save({ validateBeforeSave: false });
    return sendSuccess(res, { wishlist: user.wishlist, action }, `Item ${action}.`);
  } catch (err) {
    next(err);
  }
};
