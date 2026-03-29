/**
 * resvaspot/backend/src/models/User.js
 *
 * Covers both students and providers.
 * The role field drives what the user can do:
 *   student  → book services, buy products, chat
 *   provider → list services, manage bookings, chat
 *   admin    → full access
 */

const mongoose = require("mongoose");
const bcrypt   = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: [80, "Name cannot exceed 80 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false, // never returned in queries by default
    },
    role: {
      type: String,
      enum: ["student", "provider", "admin"],
      default: "student",
    },
    // Provider-only profile fields
    providerProfile: {
      category:    { type: String, default: null },   // "Barbering", "Braiding", etc.
      bio:         { type: String, default: "" },
      rating:      { type: Number, default: 0, min: 0, max: 5 },
      reviewCount: { type: Number, default: 0 },
      location:    { type: String, default: null },   // "Studio 12", "On-Campus", etc.
      photo: {
        type: String,
        default: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80",
      },
    },
    isActive:  { type: Boolean, default: true },
    lastLogin: { type: Date,    default: null },
  },
  { timestamps: true }
);

// ── Hash password before save ─────────────────────────────────────────────────
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ── Instance method: compare entered password with stored hash ────────────────
userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

// ── Indexes ────────────────────────────────────────────────────────────────────
userSchema.index({ role: 1 });
userSchema.index({ "providerProfile.category": 1 });
userSchema.index({ "providerProfile.rating": -1 });

// ── Strip sensitive fields from JSON output ───────────────────────────────────
userSchema.set("toJSON", {
  transform: (_, obj) => {
    delete obj.password;
    delete obj.__v;
    return obj;
  },
});

module.exports = mongoose.model("User", userSchema);
