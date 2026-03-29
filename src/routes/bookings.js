/**
 * resvaspot/backend/src/routes/bookings.js
 */

const express = require("express");
const router  = express.Router();
const { protect, authorize } = require("../middleware/auth");
const validate = require("../middleware/validate");
const {
  createBookingSchema,
  updateBookingSchema,
} = require("../validation/bookingValidation");

const {
  getBookings,
  getBooking,
  createBooking,
  updateBooking,
  deleteBooking,
  getProviderQueue,
} = require("../controllers/bookingController");

// All booking routes require login
router.use(protect);

router.get("/queue", authorize("provider", "admin"), getProviderQueue);

router.route("/")
  .get(getBookings)
  .post(validate(createBookingSchema), createBooking);

router.route("/:id")
  .get(getBooking)
  .patch(validate(updateBookingSchema), updateBooking)
  .delete(deleteBooking);

module.exports = router;
