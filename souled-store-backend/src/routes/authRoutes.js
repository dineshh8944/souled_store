// src/routes/authRoutes.js
const router  = require("express").Router();
const { body } = require("express-validator");
const authCtrl  = require("../controllers/authController");
const { protect } = require("../middleware/auth");
const { validate } = require("../middleware/validate");

// ── Register ────────────────────────────────────────────────────────────────
router.post(
  "/register",
  [
    body("name").trim().notEmpty().withMessage("Name is required").isLength({ min: 2, max: 80 }),
    body("email").normalizeEmail().isEmail().withMessage("Valid email required"),
    body("password")
      .isLength({ min: 8 }).withMessage("Password must be at least 8 characters")
      .matches(/[A-Z]/).withMessage("Password must contain an uppercase letter")
      .matches(/[0-9]/).withMessage("Password must contain a number"),
    body("phone").optional().matches(/^\d{10}$/).withMessage("Enter valid 10-digit mobile"),
  ],
  validate,
  authCtrl.register
);

// ── Login ────────────────────────────────────────────────────────────────────
router.post(
  "/login",
  [
    body("email").normalizeEmail().isEmail().withMessage("Valid email required"),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  validate,
  authCtrl.login
);

// ── Refresh access token (uses httpOnly cookie) ──────────────────────────────
router.post("/refresh", authCtrl.refresh);

// ── Logout ───────────────────────────────────────────────────────────────────
router.post("/logout", authCtrl.logout);

// ── Get current user ──────────────────────────────────────────────────────────
router.get("/me", protect, authCtrl.getMe);

module.exports = router;
