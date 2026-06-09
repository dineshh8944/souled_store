// src/middleware/validate.js
const { validationResult } = require("express-validator");
const { sendError } = require("../utils/response");

/**
 * Run after express-validator chains.
 * Collects errors and returns 422 if any exist.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors.array().map((e) => ({
      field: e.path || e.param,
      message: e.msg,
    }));
    return sendError(res, "Validation failed", 422, formatted);
  }
  next();
};

module.exports = { validate };
