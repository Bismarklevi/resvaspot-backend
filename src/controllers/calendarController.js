/**
 * resvaspot/backend/src/controllers/calendarController.js
 * ─────────────────────────────────────────────────────────────
 * Calendar controller using CalendarService for business logic.
 * ─────────────────────────────────────────────────────────────
 */

const calendarService = require("../services/calendarService");
const { successResponse } = require("../utils/response");
const { BadRequestError } = require("../utils/errors");

// ── GET /api/calendar?year=2026&month=3 ───────────────────────
exports.getMonthCalendar = async (req, res, next) => {
  try {
    const year  = parseInt(req.query.year)  || new Date().getFullYear();
    const month = parseInt(req.query.month) || new Date().getMonth() + 1;

    const appointments = await calendarService.getMonthCalendar(req.user._id, req.user.role, year, month);
    successResponse(res, { year, month, appointments }, "Month calendar retrieved successfully");
  } catch (err) {
    next(err);
  }
};

// ── GET /api/calendar/:date ───────────────────────────────────
exports.getDayCalendar = async (req, res, next) => {
  try {
    const dateStr = req.params.date; // e.g. "2026-03-27"
    const [y, m, d] = dateStr.split("-").map(Number);

    if (!y || !m || !d) {
      throw new BadRequestError("Invalid date format. Use YYYY-MM-DD.");
    }

    const appointments = await calendarService.getDayCalendar(req.user._id, req.user.role, dateStr);
    successResponse(res, { date: dateStr, appointments }, "Day calendar retrieved successfully");
  } catch (err) {
    next(err);
  }
};

// ── POST /api/calendar/block ──────────────────────────────────
exports.blockSlot = async (req, res, next) => {
  try {
    const { date, time, reason } = req.body;
    if (!date || !time) {
      throw new BadRequestError("Date and time are required.");
    }

    const blocked = await calendarService.blockSlot(req.user._id, date, time, reason);
    successResponse(res, blocked, "Slot blocked successfully", 201);
  } catch (err) {
    next(err);
  }
};
