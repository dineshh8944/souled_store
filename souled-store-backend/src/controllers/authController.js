// src/controllers/authController.js
const User = require("../models/User");
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} = require("../utils/jwt");
const { sendSuccess, sendError } = require("../utils/response");

// ─── Cookie options ────────────────────────────────────────────────────────────
const REFRESH_COOKIE_OPTS = {
  httpOnly: true,        // JS cannot access
  secure: process.env.NODE_ENV === "production", // HTTPS only in prod
  sameSite: "strict",
  maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days in ms
  path: "/api/auth",     // cookie only sent to /api/auth/* routes
};

// ─── POST /api/auth/register ───────────────────────────────────────────────────
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    // Check existing user
    const existing = await User.findOne({ email });
    if (existing) {
      return sendError(res, "Email already registered.", 409);
    }

    const user = await User.create({ name, email, password, phone });

    const accessToken  = signAccessToken(user._id);
    const refreshToken = signRefreshToken(user._id);

    // Store refresh token in DB (allows per-device revocation)
    user.refreshTokens = [refreshToken];
    await user.save({ validateBeforeSave: false });

    res.cookie("refreshToken", refreshToken, REFRESH_COOKIE_OPTS);

    return sendSuccess(
      res,
      { accessToken, user },
      "Account created successfully.",
      201
    );
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Explicitly select password (it's excluded by default)
    const user = await User.findOne({ email }).select("+password +refreshTokens");

    if (!user || !(await user.comparePassword(password))) {
      // Same message for both cases – no enumeration
      return sendError(res, "Invalid email or password.", 401);
    }

    if (!user.isActive) {
      return sendError(res, "Account deactivated. Contact support.", 403);
    }

    const accessToken  = signAccessToken(user._id);
    const refreshToken = signRefreshToken(user._id);

    // Rotate: keep up to 5 active devices, drop oldest if over
    const tokens = user.refreshTokens || [];
    if (tokens.length >= 5) tokens.shift();
    tokens.push(refreshToken);
    user.refreshTokens = tokens;
    await user.save({ validateBeforeSave: false });

    res.cookie("refreshToken", refreshToken, REFRESH_COOKIE_OPTS);

    // Strip sensitive fields before sending
    const safeUser = user.toJSON();

    return sendSuccess(res, { accessToken, user: safeUser }, "Logged in successfully.");
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/auth/refresh ────────────────────────────────────────────────────
exports.refresh = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) return sendError(res, "No refresh token.", 401);

    let decoded;
    try {
      decoded = verifyRefreshToken(token);
    } catch {
      res.clearCookie("refreshToken", { path: "/api/auth" });
      return sendError(res, "Invalid or expired refresh token.", 401);
    }

    // Verify token is in DB (rotation check – prevents reuse of stolen tokens)
    const user = await User.findById(decoded.sub).select("+refreshTokens");
    if (!user || !user.refreshTokens.includes(token)) {
      // Possible token theft — invalidate ALL tokens for this user
      if (user) {
        user.refreshTokens = [];
        await user.save({ validateBeforeSave: false });
      }
      res.clearCookie("refreshToken", { path: "/api/auth" });
      return sendError(res, "Refresh token reuse detected. Please log in again.", 401);
    }

    // Rotate: issue new pair, remove old refresh token
    const newAccessToken  = signAccessToken(user._id);
    const newRefreshToken = signRefreshToken(user._id);

    user.refreshTokens = user.refreshTokens
      .filter((t) => t !== token)
      .concat(newRefreshToken)
      .slice(-5); // max 5 devices
    await user.save({ validateBeforeSave: false });

    res.cookie("refreshToken", newRefreshToken, REFRESH_COOKIE_OPTS);

    return sendSuccess(res, { accessToken: newAccessToken }, "Token refreshed.");
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/auth/logout ─────────────────────────────────────────────────────
exports.logout = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken;

    if (token) {
      // Remove only this device's refresh token
      const decoded = (() => {
        try { return verifyRefreshToken(token); } catch { return null; }
      })();

      if (decoded) {
        const user = await User.findById(decoded.sub).select("+refreshTokens");
        if (user) {
          user.refreshTokens = (user.refreshTokens || []).filter((t) => t !== token);
          await user.save({ validateBeforeSave: false });
        }
      }
    }

    res.clearCookie("refreshToken", { path: "/api/auth" });
    return sendSuccess(res, {}, "Logged out successfully.");
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/auth/me ──────────────────────────────────────────────────────────
exports.getMe = async (req, res) => {
  // req.user is already set by protect middleware (no password/refreshTokens)
  return sendSuccess(res, { user: req.user }, "User profile fetched.");
};
