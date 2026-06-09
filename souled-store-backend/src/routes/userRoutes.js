// src/routes/userRoutes.js
const router   = require("express").Router();
const { body } = require("express-validator");
const userCtrl  = require("../controllers/userController");
const { protect } = require("../middleware/auth");
const { validate } = require("../middleware/validate");

// All user routes require authentication
router.use(protect);

// ── Profile ─────────────────────────────────────────────────────────────────
router.get("/profile", userCtrl.getProfile);
router.put(
  "/profile",
  [
    body("name").optional().trim().isLength({ min: 2, max: 80 }),
    body("phone").optional().matches(/^(\d{10})?$/).withMessage("Enter valid 10-digit mobile"),
  ],
  validate,
  userCtrl.updateProfile
);

// ── Change Password ──────────────────────────────────────────────────────────
router.put(
  "/change-password",
  [
    body("currentPassword").notEmpty().withMessage("Current password required"),
    body("newPassword")
      .isLength({ min: 8 }).withMessage("New password must be at least 8 characters")
      .matches(/[A-Z]/).withMessage("Must contain an uppercase letter")
      .matches(/[0-9]/).withMessage("Must contain a number"),
  ],
  validate,
  userCtrl.changePassword
);

// ── Addresses ────────────────────────────────────────────────────────────────
const addressValidation = [
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("phone").matches(/^\d{10}$/).withMessage("Valid 10-digit mobile required"),
  body("pincode").matches(/^\d{6}$/).withMessage("Valid 6-digit pincode required"),
  body("address").trim().notEmpty().withMessage("Address is required"),
  body("city").trim().notEmpty().withMessage("City is required"),
  body("state").trim().notEmpty().withMessage("State is required"),
  body("type").optional().isIn(["Home", "Work", "Other"]),
];

router.get("/addresses",              userCtrl.getAddresses);
router.post("/addresses", addressValidation, validate, userCtrl.addAddress);
router.put("/addresses/:addrId",  addressValidation, validate, userCtrl.updateAddress);
router.delete("/addresses/:addrId",   userCtrl.deleteAddress);

// ── Wishlist ─────────────────────────────────────────────────────────────────
router.get("/wishlist",           userCtrl.getWishlist);
router.post("/wishlist/sync",     userCtrl.syncWishlist);
router.post("/wishlist/toggle",   userCtrl.toggleWishlistItem);

module.exports = router;
