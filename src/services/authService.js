/**
 * resvaspot/backend/src/services/authService.js
 * ─────────────────────────────────────────────────────────────
 * Business logic for authentication and user profiles.
 * ─────────────────────────────────────────────────────────────
 */

const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { BadRequestError, UnauthorizedError, ConflictError, ForbiddenError } = require("../utils/errors");

class AuthService {
  /**
   * Generate JWT token
   */
  generateToken(userId) {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    });
  }

  /**
   * Register a new user
   */
  async register(userData) {
    const { name, email, password, role } = userData;

    if (!name || !email || !password) {
      throw new BadRequestError("Name, email, and password are all required.");
    }

    const existing = await User.findOne({ email });
    if (existing) {
      throw new ConflictError("An account with that email already exists.");
    }

    // Only allow 'student' or 'provider' on self-registration
    const safeRole = role === "provider" ? "provider" : "student";

    const user = await User.create({ name, email, password, role: safeRole });
    const token = this.generateToken(user._id);

    return { user, token };
  }

  /**
   * Login a user
   */
  async login(email, password) {
    if (!email || !password) {
      throw new BadRequestError("Email and password are required.");
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.matchPassword(password))) {
      throw new UnauthorizedError("Invalid email or password.");
    }

    if (!user.isActive) {
      throw new ForbiddenError("This account has been deactivated. Contact support.");
    }

    // Record last login time
    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    const token = this.generateToken(user._id);
    return { user, token };
  }

  /**
   * Update user profile
   */
  async updateProfile(userId, updateData) {
    const allowedFields = ["name", "providerProfile"];
    const updates = {};
    allowedFields.forEach((field) => {
      if (updateData[field] !== undefined) updates[field] = updateData[field];
    });

    const user = await User.findByIdAndUpdate(userId, updates, {
      new: true,
      runValidators: true,
    });

    return user;
  }

  /**
   * Change user password
   */
  async changePassword(userId, currentPassword, newPassword) {
    if (!currentPassword || !newPassword) {
      throw new BadRequestError("currentPassword and newPassword are required.");
    }

    const user = await User.findById(userId).select("+password");
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      throw new UnauthorizedError("Current password is incorrect.");
    }

    user.password = newPassword;
    await user.save();

    const token = this.generateToken(user._id);
    return { user, token };
  }
}

module.exports = new AuthService();
