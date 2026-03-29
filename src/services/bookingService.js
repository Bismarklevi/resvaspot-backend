/**
 * resvaspot/backend/src/services/bookingService.js
 * ─────────────────────────────────────────────────────────────
 * Business logic for bookings.
 * ─────────────────────────────────────────────────────────────
 */

const Booking = require("../models/Booking");
const Service = require("../models/Service");
const { NotFoundError, ConflictError, ForbiddenError } = require("../utils/errors");

class BookingService {
  /**
   * Get all bookings for a user (as client or provider)
   */
  async getBookings(userId, role, query = {}) {
    const filter = {};
    if (role === "provider") {
      filter.provider = userId;
    } else {
      filter.client = userId;
    }

    if (query.status) filter.status = query.status;

    const bookings = await Booking.find(filter)
      .populate("client", "name email")
      .populate("provider", "name providerProfile")
      .sort({ scheduledDate: -1 });

    return bookings;
  }

  /**
   * Get provider's upcoming queue
   */
  async getProviderQueue(providerId) {
    return await Booking.find({
      provider: providerId,
      status: { $in: ["Pending", "Confirmed", "Updated"] },
      scheduledDate: { $gte: new Date().setHours(0, 0, 0, 0) },
    })
      .populate("client", "name email")
      .sort({ scheduledDate: 1, scheduledTime: 1 });
  }

  /**
   * Get a single booking by ID with authorization check
   */
  async getBookingById(bookingId, userId, role) {
    const booking = await Booking.findById(bookingId)
      .populate("client", "name email")
      .populate("provider", "name providerProfile")
      .populate("service", "title category");

    if (!booking) {
      throw new NotFoundError("Booking not found.");
    }

    const isClient = booking.client?._id?.toString() === userId.toString();
    const isProvider = booking.provider?._id?.toString() === userId.toString();

    if (!isClient && !isProvider && role !== "admin") {
      throw new ForbiddenError("Not authorised to view this booking.");
    }

    return booking;
  }

  /**
   * Create a new booking
   */
  async createBooking(userId, bookingData) {
    const { serviceId, scheduledDate, scheduledTime, notes, paymentMethod } = bookingData;

    const service = await Service.findById(serviceId).populate("provider", "name providerProfile");
    if (!service || !service.isActive) {
      throw new NotFoundError("Service not found or inactive.");
    }

    // Check for conflict
    const conflict = await Booking.findOne({
      provider: service.provider._id,
      scheduledDate: new Date(scheduledDate),
      scheduledTime,
      status: { $in: ["Pending", "Confirmed", "Updated"] },
    });

    if (conflict) {
      throw new ConflictError("That time slot is already booked. Please choose another.");
    }

    const booking = await Booking.create({
      client: userId,
      provider: service.provider._id,
      service: service._id,
      snapshot: {
        serviceName: service.title,
        category: service.category,
        price: service.price,
        duration: service.duration,
        providerName: service.provider.name,
        providerPhoto: service.provider.providerProfile?.photo || null,
        providerRating: String(service.provider.providerProfile?.rating || "N/A"),
        location: service.locationDetail || service.location,
      },
      scheduledDate: new Date(scheduledDate),
      scheduledTime,
      notes: notes || "",
      paymentMethod: paymentMethod || null,
      status: "Pending", // Default to pending for provider to accept
    });

    // Increment booking count on service
    await Service.findByIdAndUpdate(serviceId, { $inc: { bookingCount: 1 } });

    return await booking.populate("client", "name email");
  }

  /**
   * Update booking status or details
   */
  async updateBooking(bookingId, userId, role, updateData) {
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      throw new NotFoundError("Booking not found.");
    }

    const isClient = booking.client?.toString() === userId.toString();
    const isProvider = booking.provider?.toString() === userId.toString();

    if (!isClient && !isProvider && role !== "admin") {
      throw new ForbiddenError("Not authorised to update this booking.");
    }

    // Business rule: cannot update cancelled or completed bookings
    if (["Cancelled", "Completed"].includes(booking.status)) {
      throw new ConflictError(`Cannot update a ${booking.status.toLowerCase()} booking.`);
    }

    // Apply updates
    const allowedUpdates = ["status", "scheduledTime", "scheduledDate", "notes", "cancelReason"];
    allowedUpdates.forEach((key) => {
      if (updateData[key] !== undefined) {
        booking[key] = updateData[key];
      }
    });

    if (updateData.status === "Cancelled") {
      booking.cancelledAt = new Date();
    }

    return await booking.save();
  }
}

module.exports = new BookingService();
