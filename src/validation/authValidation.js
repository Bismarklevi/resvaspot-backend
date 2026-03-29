/**
 * resvaspot/backend/src/validation/authValidation.js
 * ─────────────────────────────────────────────────────────────
 * Joi schemas for auth-related requests.
 * ─────────────────────────────────────────────────────────────
 */

const Joi = require("joi");

const registerSchema = Joi.object({
  body: Joi.object({
    name: Joi.string().required().max(80).messages({
      'string.empty': 'Name is required',
      'string.max': 'Name cannot exceed 80 characters'
    }),
    email: Joi.string().required().email().lowercase().messages({
      'string.empty': 'Email is required',
      'string.email': 'Please enter a valid email address'
    }),
    password: Joi.string().required().min(6).messages({
      'string.empty': 'Password is required',
      'string.min': 'Password must be at least 6 characters'
    }),
    role: Joi.string().valid('student', 'provider').default('student'),
  })
});

const loginSchema = Joi.object({
  body: Joi.object({
    email: Joi.string().required().email().messages({
      'string.empty': 'Email is required',
      'string.email': 'Please enter a valid email address'
    }),
    password: Joi.string().required().messages({
      'string.empty': 'Password is required'
    }),
  })
});

const updateProfileSchema = Joi.object({
  body: Joi.object({
    name: Joi.string().max(80),
    providerProfile: Joi.object({
      category: Joi.string().allow(null),
      bio: Joi.string().allow("").max(500),
      location: Joi.string().allow(null),
      photo: Joi.string().uri().allow(null),
    })
  })
});

const changePasswordSchema = Joi.object({
  body: Joi.object({
    currentPassword: Joi.string().required().messages({
      'string.empty': 'Current password is required'
    }),
    newPassword: Joi.string().required().min(6).messages({
      'string.empty': 'New password is required',
      'string.min': 'New password must be at least 6 characters'
    }),
  })
});

module.exports = {
  registerSchema,
  loginSchema,
  updateProfileSchema,
  changePasswordSchema,
};
