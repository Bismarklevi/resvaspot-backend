/**
 * resvaspot/backend/src/models/Booking.js
 *
 * Mirrors the booking card data used in the frontend booking.js:
 *   id, client, service, provider, providerPhoto, providerRating,
 *   time, date, status, category, location
 */

const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    // The user who made the booking (student)
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Client is required"],
    },
    // The provider fulfilling the booking
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Provider is required"],
    },
    // The service being booked
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: function() { return this.status !== "Blocked"; },
    },
    // Snapshot fields (so bookings stay accurate even if service changes later)
    snapshot: {
      serviceName:   { type: String, required: true },
      category:      { type: String, required: true },
      price:         { type: Number, required: true },
      duration:      { type: Number, default: 60 },
      providerName:  { type: String, required: true },
      providerPhoto: { type: String, default: null },
      providerRating:{ type: String, default: "N/A" },
      location:      { type: String, default: "On-Campus" },
    },
    // Scheduled date & time
    scheduledDate: {
      type: Date,
      required: [true, "Scheduled date is required"],
    },
    scheduledTime: {
      type: String,
      required: [true, "Scheduled time is required"],
      // e.g. "10:00 AM"
    },
    // Status matches frontend: Confirmed, Pending, Updated, Cancelled
    status: {
      type: String,
      enum: ["Pending", "Confirmed", "Updated", "Cancelled", "Completed", "Blocked"],
      default: "Pending",
    },
    notes: {
      type: String,
      maxlength: [500, "Notes cannot exceed 500 characters"],
      default: "",
    },
    // Payment
    paymentStatus: {
      type: String,
      enum: ["unpaid", "paid", "refunded"],
      default: "unpaid",
    },
    paymentMethod: {
      type: String,
      enum: ["card", "mobile_money", "bank_transfer", null],
      default: null,
    },
    // Cancellation tracking
    cancelledAt:   { type: Date, default: null },
    cancelReason:  { type: String, default: null },
  },
  { timestamps: true }
);

// ── Indexes ────────────────────────────────────────────────────────────────────
bookingSchema.index({ client: 1, status: 1 });
bookingSchema.index({ provider: 1, scheduledDate: 1 });

// ── Virtual: human-readable "date" label (matches frontend "Today" / "Tomorrow") ─
bookingSchema.virtual("dateLabel").get(function () {
  const today    = new Date();
  const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);
  const sd = this.scheduledDate;
  if (!sd) return "";
  if (sd.toDateString() === today.toDateString())    return "Today";
  if (sd.toDateString() === tomorrow.toDateString()) return "Tomorrow";
  return sd.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
});

bookingSchema.set("toJSON", {
  virtuals: true,
  transform: (_, obj) => { delete obj.__v; return obj; },
});

module.exports = mongoose.model("Booking", bookingSchema);
