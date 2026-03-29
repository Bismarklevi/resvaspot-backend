/**
 * resvaspot/backend/src/utils/response.js
 * ─────────────────────────────────────────────────────────────
 * Standardised API response formatter.
 * ─────────────────────────────────────────────────────────────
 */

const successResponse = (res, data, message = 'Success', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    ...(data && { data }),
  });
};

const paginatedResponse = (res, data, count, total, page, limit, message = 'Success') => {
  return res.status(200).json({
    success: true,
    message,
    data,
    pagination: {
      count,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  });
};

module.exports = {
  successResponse,
  paginatedResponse,
};
