/**
 * resvaspot/backend/src/controllers/serviceController.js
 * ─────────────────────────────────────────────────────────────
 * Service controller using ServiceService for business logic.
 * ─────────────────────────────────────────────────────────────
 */

const serviceService = require("../services/serviceService");
const { successResponse, paginatedResponse } = require("../utils/response");

// ── GET /api/services ─────────────────────────────────────────
exports.getServices = async (req, res, next) => {
  try {
    const { services, total, page, limit } = await serviceService.getServices(req.query);
    paginatedResponse(res, services, services.length, total, page, limit, "Services retrieved successfully");
  } catch (err) {
    next(err);
  }
};

// ── GET /api/services/:id ─────────────────────────────────────
exports.getService = async (req, res, next) => {
  try {
    const service = await serviceService.getServiceById(req.params.id);
    successResponse(res, service, "Service retrieved successfully");
  } catch (err) {
    next(err);
  }
};

// ── POST /api/services ────────────────────────────────────────
exports.createService = async (req, res, next) => {
  try {
    const service = await serviceService.createService(req.user._id, req.body);
    successResponse(res, service, "Service created successfully", 201);
  } catch (err) {
    next(err);
  }
};

// ── PATCH /api/services/:id ───────────────────────────────────
exports.updateService = async (req, res, next) => {
  try {
    const service = await serviceService.updateService(req.params.id, req.user._id, req.user.role, req.body);
    successResponse(res, service, "Service updated successfully");
  } catch (err) {
    next(err);
  }
};

// ── DELETE /api/services/:id ──────────────────────────────────
exports.deleteService = async (req, res, next) => {
  try {
    await serviceService.deleteService(req.params.id, req.user._id, req.user.role);
    successResponse(res, null, "Service removed from listings successfully");
  } catch (err) {
    next(err);
  }
};

// ── GET /api/services/provider/mine ──────────────────────────
exports.getMyServices = async (req, res, next) => {
  try {
    const services = await serviceService.getProviderServices(req.user._id);
    successResponse(res, services, "Provider services retrieved successfully");
  } catch (err) {
    next(err);
  }
};
