/**
 * resvaspot/backend/src/validation/productValidation.js
 * ─────────────────────────────────────────────────────────────
 * Joi schemas for product-related requests.
 * ─────────────────────────────────────────────────────────────
 */

const Joi = require("joi");

const createProductSchema = Joi.object({
  body: Joi.object({
    name: Joi.string().required().max(100).messages({
      'string.empty': 'Product name is required'
    }),
    description: Joi.string().allow("").max(500),
    category: Joi.string().valid(
      "hair",
      "barbering",
      "skincare",
      "nails",
      "laundry",
      "accessories"
    ).required().messages({
      'any.only': 'Invalid category selected',
      'any.required': 'Category is required'
    }),
    price: Joi.number().required().min(0).messages({
      'number.base': 'Price must be a number',
      'number.min': 'Price cannot be negative'
    }),
    stock: Joi.number().integer().min(0).default(0),
    imageUrl: Joi.string().uri().allow(null),
    badge: Joi.string().allow(null),
  })
});

const updateProductSchema = Joi.object({
  body: Joi.object({
    name: Joi.string().max(100),
    description: Joi.string().allow("").max(500),
    category: Joi.string().valid(
      "hair",
      "barbering",
      "skincare",
      "nails",
      "laundry",
      "accessories"
    ),
    price: Joi.number().min(0),
    stock: Joi.number().integer().min(0),
    imageUrl: Joi.string().uri().allow(null),
    badge: Joi.string().allow(null),
    isActive: Joi.boolean(),
  })
});

const productQuerySchema = Joi.object({
  query: Joi.object({
    category: Joi.string(),
    search: Joi.string(),
    page: Joi.number().integer().min(1),
    limit: Joi.number().integer().min(1).max(100),
    sort: Joi.string().valid("newest", "price_asc", "price_desc", "popular"),
  })
});

module.exports = {
  createProductSchema,
  updateProductSchema,
  productQuerySchema,
};
