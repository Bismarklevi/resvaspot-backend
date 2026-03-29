/**
 * resvaspot/backend/src/controllers/bookingController.js
 * ─────────────────────────────────────────────────────────────
 * Booking controller using BookingService for business logic.
 * ─────────────────────────────────────────────────────────────
 */

const bookingService = require("../services/bookingService");
const { successResponse } = require("../utils/response");

// ── Helper: shape a booking document into the frontend card format ────────────
const toCardFormat = (booking) => ({
  id:              booking._id,
  client:          booking.client?.name || "Unknown",
  service:         booking.snapshot.serviceName,
  provider:        booking.snapshot.providerName,
  providerPhoto:   booking.snapshot.providerPhoto,
  providerRating:  booking.snapshot.providerRating,
  time:            booking.scheduledTime,
  date:            booking.dateLabel,                // virtual: "Today", "Tomorrow", etc.
  status:          booking.status,
  category:        booking.snapshot.category,
  location:        booking.snapshot.location,
  // Extra fields available to detail views
  price:           booking.snapshot.price,
  notes:           booking.notes,
  paymentStatus:   booking.paymentStatus,
  createdAt:       booking.createdAt,
});

// ── GET /api/bookings ─────────────────────────────────────────
exports.getBookings = async (req, res, next) => {
  try {
    const bookings = await bookingService.getBookings(req.user._id, req.user.role, req.query);
    successResponse(res, bookings.map(toCardFormat), "Bookings retrieved successfully");
  } catch (err) {
    next(err);
  }
};

// ── GET /api/bookings/queue ───────────────────────────────────
exports.getProviderQueue = async (req, res, next) => {
  try {
    const bookings = await bookingService.getProviderQueue(req.user._id);
    successResponse(res, bookings.map(toCardFormat), "Provider queue retrieved successfully");
  } catch (err) {
    next(err);
  }
};

// ── GET /api/bookings/:id ─────────────────────────────────────
exports.getBooking = async (req, res, next) => {
  try {
    const booking = await bookingService.getBookingById(req.params.id, req.user._id, req.user.role);
    successResponse(res, toCardFormat(booking), "Booking details retrieved successfully");
  } catch (err) {
    next(err);
  }
};

// ── POST /api/bookings ────────────────────────────────────────
exports.createBooking = async (req, res, next) => {
  try {
    const booking = await bookingService.createBooking(req.user._id, req.body);
    successResponse(res, toCardFormat(booking), "Booking created successfully", 201);
  } catch (err) {
    next(err);
  }
};

// ── PATCH /api/bookings/:id ───────────────────────────────────
exports.updateBooking = async (req, res, next) => {
  try {
    const booking = await bookingService.updateBooking(req.params.id, req.user._id, req.user.role, req.body);
    successResponse(res, toCardFormat(booking), "Booking updated successfully");
  } catch (err) {
    next(err);
  }
};

// ── DELETE /api/bookings/:id ──────────────────────────────────
// Not deleted, just set to Cancelled
exports.deleteBooking = async (req, res, next) => {
  try {
    const booking = await bookingService.updateBooking(req.params.id, req.user._id, req.user.role, {
      status: "Cancelled",
      cancelReason: req.body.reason || "User cancelled",
    });
    successResponse(res, toCardFormat(booking), "Booking cancelled successfully");
  } catch (err) {
    next(err);
  }
};
