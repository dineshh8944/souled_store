// src/utils/jwt.js
const jwt = require("jsonwebtoken");

const ACCESS_SECRET  = process.env.JWT_SECRET;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;
const ACCESS_EXP     = process.env.JWT_EXPIRES_IN  || "7d";
const REFRESH_EXP    = process.env.JWT_REFRESH_EXPIRES_IN || "30d";

if (!ACCESS_SECRET || !REFRESH_SECRET) {
  throw new Error("JWT_SECRET and JWT_REFRESH_SECRET must be set in .env");
}

/**
 * Sign a short-lived access token.
 * Payload only stores the user's Mongo _id — nothing sensitive.
 */
const signAccessToken = (userId) =>
  jwt.sign({ sub: userId.toString() }, ACCESS_SECRET, {
    expiresIn: ACCESS_EXP,
    algorithm: "HS256",
  });

/**
 * Sign a long-lived refresh token (stored hashed in User.refreshTokens).
 */
const signRefreshToken = (userId) =>
  jwt.sign({ sub: userId.toString() }, REFRESH_SECRET, {
    expiresIn: REFRESH_EXP,
    algorithm: "HS256",
  });

/**
 * Verify an access token.
 * Returns decoded payload or throws.
 */
const verifyAccessToken = (token) =>
  jwt.verify(token, ACCESS_SECRET, { algorithms: ["HS256"] });

/**
 * Verify a refresh token.
 */
const verifyRefreshToken = (token) =>
  jwt.verify(token, REFRESH_SECRET, { algorithms: ["HS256"] });

/**
 * Extract token from Authorization header: "Bearer <token>"
 * Returns null if missing or malformed.
 */
const extractBearerToken = (req) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Bearer ")) return null;
  const token = auth.split(" ")[1];
  return token && token.length > 0 ? token : null;
};

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  extractBearerToken,
};
