/**
 * resvaspot/backend/src/models/Service.js
 *
 * Represents a service listing created by a provider.
 * Categories match the frontend services.html page:
 *   Barbering, Braiding, Laundry, Facial Artistry, Manicure, Tutoring
 */

const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
  {
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Provider is required"],
    },
    title: {
      type: String,
      required: [true, "Service title is required"],
      trim: true,
      maxlength: [100, "Title cannot exceed 100 characters"],
    },
    description: {
      type: String,
      default: "",
      maxlength: [600, "Description cannot exceed 600 characters"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: [
        "Barbering",
        "Braiding",
        "Laundry",
        "Facial Artistry",
        "Manicure",
        "Tutoring",
        "Other",
      ],
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },
    // Duration in minutes (used by the calendar to block slots)
    duration: {
      type: Number,
      default: 60,
      min: 15,
    },
    location: {
      type: String,
      enum: ["On-Campus", "Off-Campus", "Remote"],
      default: "On-Campus",
    },
    locationDetail: {
      type: String,
      default: "", // e.g. "Studio 12", "Room 204 — Science Block"
    },
    // Cover photo URL
    photo: {
      type: String,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    bookingCount: {
      type: Number,
      default: 0,
    },
    rating: {
      average: { type: Number, default: 0 },
      count:   { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

// ── Indexes ────────────────────────────────────────────────────────────────────
serviceSchema.index({ category: 1, isActive: 1 });
serviceSchema.index({ provider: 1 });
serviceSchema.index({ "rating.average": -1 });

// ── Virtual: formatted price ──────────────────────────────────────────────────
serviceSchema.virtual("priceFormatted").get(function () {
  return `GHS ${this.price.toFixed(2)}`;
});

serviceSchema.set("toJSON", {
  virtuals: true,
  transform: (_, obj) => { delete obj.__v; return obj; },
});

module.exports = mongoose.model("Service", serviceSchema);
