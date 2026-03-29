/**
 * resvaspot/backend/src/routes/calendar.js
 */

const express = require("express");
const router  = express.Router();
const { protect } = require("../middleware/auth");
const {
  getMonthCalendar,
  getDayCalendar,
  blockSlot,
} = require("../controllers/calendarController");

// All calendar routes require login
router.use(protect);

// GET /api/calendar?year=2026&month=3
router.get("/", getMonthCalendar);

// GET /api/calendar/2026-03-27
router.get("/:date", getDayCalendar);

// POST /api/calendar/block
router.post("/block", blockSlot);

module.exports = router;
