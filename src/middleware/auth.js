/**
 * resvaspot/backend/src/middleware/auth.js
 * ─────────────────────────────────────────────────────────────
 * protect   → verifies JWT, attaches req.user
 * authorize → role-based guard, use after protect
 * ─────────────────────────────────────────────────────────────
 */

const jwt  = require("jsonwebtoken");
const User = require("../models/User");

// ── protect ───────────────────────────────────────────────────────────────────
const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Not authorised — no token provided.",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Not authorised — user no longer exists.",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account has been deactivated. Please contact support.",
      });
    }

    req.user = user;
    next();
  } catch (err) {
    const msg =
      err.name === "TokenExpiredError"
        ? "Session expired — please sign in again."
        : "Invalid token — please sign in again.";

    return res.status(401).json({ success: false, message: msg });
  }
};

// ── authorize(...roles) ───────────────────────────────────────────────────────
// Usage: router.delete("/:id", protect, authorize("admin"), handler)
const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: `Access denied — role '${req.user.role}' cannot perform this action.`,
    });
  }
  next();
};

module.exports = { protect, authorize };
