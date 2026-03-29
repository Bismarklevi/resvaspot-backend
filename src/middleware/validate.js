/**
 * resvaspot/backend/src/middleware/validate.js
 * ─────────────────────────────────────────────────────────────
 * Middleware to validate request data using Joi schemas.
 * ─────────────────────────────────────────────────────────────
 */

const { BadRequestError } = require("../utils/errors");

const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(
      {
        body: req.body,
        query: req.query,
        params: req.params,
      },
      {
        abortEarly: false,
        allowUnknown: true,
        stripUnknown: true,
      }
    );

    if (error) {
      const details = error.details.map((d) => ({
        field: d.path.join('.'),
        message: d.message,
      }));
      
      const err = new BadRequestError("Validation Error");
      err.errors = details;
      return next(err);
    }

    // Replace req data with validated and stripped data
    req.body = value.body || req.body;
    req.query = value.query || req.query;
    req.params = value.params || req.params;
    
    next();
  };
};

module.exports = validate;
