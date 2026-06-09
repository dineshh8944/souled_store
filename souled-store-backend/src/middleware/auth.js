// src/middleware/auth.js
const User = require("../models/User");
const { verifyAccessToken, extractBearerToken } = require("../utils/jwt");
const { sendError } = require("../utils/response");

/**
 * protect — verifies JWT access token and attaches req.user.
 * Rejects if token missing, invalid, expired, or password changed after issue.
 */
const protect = async (req, res, next) => {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      return sendError(res, "Authentication required. Please log in.", 401);
    }

    // Verify signature + expiry
    let decoded;
    try {
      decoded = verifyAccessToken(token);
    } catch (err) {
      if (err.name === "TokenExpiredError") {
        return sendError(res, "Session expired. Please log in again.", 401);
      }
      return sendError(res, "Invalid token. Please log in.", 401);
    }

    // Load user (exclude password & refreshTokens)
    const user = await User.findById(decoded.sub).select("-password -refreshTokens");
    if (!user) {
      return sendError(res, "User no longer exists.", 401);
    }

    if (!user.isActive) {
      return sendError(res, "Account deactivated. Contact support.", 403);
    }

    // Guard: password changed after token was issued
    if (user.passwordChangedAfter(decoded.iat)) {
      return sendError(res, "Password recently changed. Please log in again.", 401);
    }

    req.user = user; // safe – password is not selected
    next();
  } catch (err) {
    console.error("Auth middleware error:", err);
    return sendError(res, "Authentication failed.", 401);
  }
};

module.exports = { protect };
