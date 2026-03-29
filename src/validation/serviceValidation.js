/**
 * resvaspot/backend/src/validation/serviceValidation.js
 * ─────────────────────────────────────────────────────────────
 * Joi schemas for service-related requests.
 * ─────────────────────────────────────────────────────────────
 */

const Joi = require("joi");

const createServiceSchema = Joi.object({
  body: Joi.object({
    title: Joi.string().required().max(100).messages({
      'string.empty': 'Service title is required',
      'string.max': 'Title cannot exceed 100 characters'
    }),
    description: Joi.string().allow("").max(600),
    category: Joi.string().valid(
      "Barbering",
      "Braiding",
      "Laundry",
      "Facial Artistry",
      "Manicure",
      "Tutoring",
      "Other"
    ).required().messages({
      'any.only': 'Invalid category selected',
      'any.required': 'Category is required'
    }),
    price: Joi.number().required().min(0).messages({
      'number.base': 'Price must be a number',
      'number.min': 'Price cannot be negative'
    }),
    duration: Joi.number().default(60).min(15),
    location: Joi.string().valid("On-Campus", "Off-Campus", "Remote").default("On-Campus"),
    locationDetail: Joi.string().allow("").max(200),
    photo: Joi.string().uri().allow(null),
  })
});

const updateServiceSchema = Joi.object({
  body: Joi.object({
    title: Joi.string().max(100),
    description: Joi.string().allow("").max(600),
    category: Joi.string().valid(
      "Barbering",
      "Braiding",
      "Laundry",
      "Facial Artistry",
      "Manicure",
      "Tutoring",
      "Other"
    ),
    price: Joi.number().min(0),
    duration: Joi.number().min(15),
    location: Joi.string().valid("On-Campus", "Off-Campus", "Remote"),
    locationDetail: Joi.string().allow("").max(200),
    photo: Joi.string().uri().allow(null),
    isActive: Joi.boolean(),
  })
});

const serviceQuerySchema = Joi.object({
  query: Joi.object({
    category: Joi.string(),
    location: Joi.string(),
    search: Joi.string(),
    page: Joi.number().integer().min(1),
    limit: Joi.number().integer().min(1).max(100),
    sort: Joi.string().valid("newest", "popular", "rating", "price_asc", "price_desc"),
  })
});

module.exports = {
  createServiceSchema,
  updateServiceSchema,
  serviceQuerySchema,
};
