/**
 * resvaspot/backend/src/services/calendarService.js
 * ─────────────────────────────────────────────────────────────
 * Business logic for calendar views.
 * ─────────────────────────────────────────────────────────────
 */

const Booking = require("../models/Booking");

class CalendarService {
  /**
   * Helper: format a date as YYYY-MM-DD
   */
  toKey(date) {
    const d = new Date(date);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  /**
   * Get calendar data for a specific month
   */
  async getMonthCalendar(userId, role, year, month) {
    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 0, 23, 59, 59);

    const filter = {
      scheduledDate: { $gte: startOfMonth, $lte: endOfMonth },
      status: { $nin: ["Cancelled"] },
    };

    if (role === "provider") {
      filter.provider = userId;
    } else {
      filter.client = userId;
    }

    const bookings = await Booking.find(filter)
      .populate("client", "name")
      .populate("service", "title")
      .sort({ scheduledDate: 1, scheduledTime: 1 });

    const grouped = {};
    bookings.forEach((b) => {
      const key = this.toKey(b.scheduledDate);
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push({
        id: b._id,
        time: b.scheduledTime,
        client: b.client?.name || b.snapshot.providerName,
        service: b.service?.title || b.snapshot.serviceName,
        status: b.status,
      });
    });

    return grouped;
  }

  /**
   * Get calendar data for a specific day
   */
  async getDayCalendar(userId, role, dateStr) {
    const [y, m, d] = dateStr.split("-").map(Number);
    const dayStart = new Date(y, m - 1, d, 0, 0, 0);
    const dayEnd = new Date(y, m - 1, d, 23, 59, 59);

    const filter = {
      scheduledDate: { $gte: dayStart, $lte: dayEnd },
      status: { $nin: ["Cancelled"] },
    };

    if (role === "provider") {
      filter.provider = userId;
    } else {
      filter.client = userId;
    }

    const bookings = await Booking.find(filter)
      .populate("client", "name")
      .populate("service", "title")
      .sort({ scheduledTime: 1 });

    return bookings.map((b) => ({
      id: b._id,
      time: b.scheduledTime,
      client: b.client?.name || b.snapshot.providerName,
      service: b.service?.title || b.snapshot.serviceName,
      status: b.status,
    }));
  }

  /**
   * Block a time slot (for providers)
   */
  async blockSlot(providerId, date, time, reason) {
    // Create a blocked "booking"
    return await Booking.create({
      provider: providerId,
      client: providerId, // self-blocked
      service: null, // no service associated
      snapshot: {
        serviceName: "Blocked Slot",
        category: "System",
        price: 0,
        providerName: "Self",
      },
      scheduledDate: new Date(date),
      scheduledTime: time,
      status: "Blocked",
      notes: reason || "Unavailable",
    });
  }
}

module.exports = new CalendarService();
