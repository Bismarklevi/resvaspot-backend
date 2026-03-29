/**
 * resvaspot/backend/src/controllers/authController.js
 * ─────────────────────────────────────────────────────────────
 * Authentication controller using AuthService for business logic.
 * ─────────────────────────────────────────────────────────────
 */

const authService = require("../services/authService");
const { successResponse } = require("../utils/response");

// ── Helper: format auth response ─────────────────────────────
const sendAuthResponse = (res, user, token, statusCode = 200, message = "Success") => {
  successResponse(res, {
    token,
    user: {
      id:              user._id,
      name:            user.name,
      email:           user.email,
      role:            user.role,
      providerProfile: user.providerProfile,
    },
  }, message, statusCode);
};

// ── POST /api/auth/register ───────────────────────────────────
exports.register = async (req, res, next) => {
  try {
    const { user, token } = await authService.register(req.body);
    sendAuthResponse(res, user, token, 201, "Account created successfully");
  } catch (err) {
    next(err);
  }
};

// ── POST /api/auth/login ──────────────────────────────────────
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { user, token } = await authService.login(email, password);
    sendAuthResponse(res, user, token, 200, "Login successful");
  } catch (err) {
    next(err);
  }
};

// ── GET /api/auth/me ──────────────────────────────────────────
exports.getMe = async (req, res) => {
  successResponse(res, req.user, "Current user retrieved successfully");
};

// ── PATCH /api/auth/me ────────────────────────────────────────
exports.updateMe = async (req, res, next) => {
  try {
    const user = await authService.updateProfile(req.user._id, req.body);
    successResponse(res, user, "Profile updated successfully");
  } catch (err) {
    next(err);
  }
};

// ── PATCH /api/auth/password ──────────────────────────────────
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const { user, token } = await authService.changePassword(req.user._id, currentPassword, newPassword);
    sendAuthResponse(res, user, token, 200, "Password changed successfully");
  } catch (err) {
    next(err);
  }
};
