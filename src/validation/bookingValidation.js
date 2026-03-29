/**
 * resvaspot/backend/src/validation/bookingValidation.js
 * ─────────────────────────────────────────────────────────────
 * Joi schemas for booking-related requests.
 * ─────────────────────────────────────────────────────────────
 */

const Joi = require("joi");

const createBookingSchema = Joi.object({
  body: Joi.object({
    serviceId: Joi.string().required().messages({
      'string.empty': 'Service ID is required'
    }),
    scheduledDate: Joi.date().required().greater('now').messages({
      'date.base': 'Scheduled date must be a valid date',
      'date.greater': 'Scheduled date must be in the future'
    }),
    scheduledTime: Joi.string().required().messages({
      'string.empty': 'Scheduled time is required'
    }),
    notes: Joi.string().allow("").max(500),
    paymentMethod: Joi.string().valid('card', 'mobile_money', 'bank_transfer', null).allow(null),
  })
});

const updateBookingSchema = Joi.object({
  body: Joi.object({
    status: Joi.string().valid("Pending", "Confirmed", "Updated", "Cancelled", "Completed"),
    scheduledDate: Joi.date().greater('now'),
    scheduledTime: Joi.string(),
    notes: Joi.string().allow("").max(500),
    cancelReason: Joi.string().allow("").max(500),
  })
});

module.exports = {
  createBookingSchema,
  updateBookingSchema,
};
