/**
 * resvaspot/backend/src/middleware/error.js
 * ─────────────────────────────────────────────────────────────
 * Centralised Express error handler.
 * Must be the LAST app.use() registered in server.js.
 * ─────────────────────────────────────────────────────────────
 */

const { isProductionRuntime } = require("../config/runtime");

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message    = err.message    || "Internal Server Error";
  let errors     = null;
  const isProduction = isProductionRuntime();

  // ── Mongoose: bad ObjectId ─────────────────────────────────
  if (err.name === "CastError" && err.kind === "ObjectId") {
    statusCode = 404;
    message    = "Resource not found.";
  }

  // ── Mongoose: duplicate key (e.g. unique email) ───────────
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue)[0];
    message = `An account with that ${field} already exists.`;
  }

  // ── Mongoose: validation error ────────────────────────────
  if (err.name === "ValidationError") {
    statusCode = 400;
    errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    message = "Validation Error";
  }

  // ── Joi or express-validator (if added later) ─────────────
  if (err.isJoi || (err.errors && Array.isArray(err.errors))) {
    statusCode = 400;
    errors = err.errors;
    message = "Validation Error";
  }

  // ── Log in development ────────────────────────────────────
  if (!isProduction) {
    console.error(`\n[ERROR] ${statusCode} — ${message}`);
    if (errors) console.error(JSON.stringify(errors, null, 2));
    console.error(err.stack);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors && { errors }),
    ...(!isProduction && { stack: err.stack }),
  });
};

module.exports = errorHandler;
