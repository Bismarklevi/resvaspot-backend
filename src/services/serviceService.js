/**
 * resvaspot/backend/src/services/serviceService.js
 * ─────────────────────────────────────────────────────────────
 * Business logic for service listings.
 * ─────────────────────────────────────────────────────────────
 */

const Service = require("../models/Service");
const { NotFoundError, ForbiddenError } = require("../utils/errors");

class ServiceService {
  /**
   * Get all services with filtering, sorting, and pagination
   */
  async getServices(query = {}) {
    const filter = { isActive: true };

    if (query.category) filter.category = query.category;
    if (query.location) filter.location = query.location;
    if (query.search) {
      filter.title = { $regex: query.search, $options: "i" };
    }

    // Pagination
    const page = Math.max(1, parseInt(query.page) || 1);
    const limit = Math.min(50, parseInt(query.limit) || 12);
    const skip = (page - 1) * limit;

    // Sort
    const sortOptions = {
      newest: { createdAt: -1 },
      popular: { bookingCount: -1 },
      rating: { "rating.average": -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
    };
    const sort = sortOptions[query.sort] || { createdAt: -1 };

    const [services, total] = await Promise.all([
      Service.find(filter)
        .populate("provider", "name providerProfile.photo providerProfile.rating providerProfile.reviewCount")
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Service.countDocuments(filter),
    ]);

    return { services, total, page, limit };
  }

  /**
   * Get a single service by ID
   */
  async getServiceById(serviceId) {
    const service = await Service.findById(serviceId).populate(
      "provider",
      "name providerProfile"
    );

    if (!service || !service.isActive) {
      throw new NotFoundError("Service not found.");
    }

    return service;
  }

  /**
   * Create a new service
   */
  async createService(userId, serviceData) {
    return await Service.create({
      ...serviceData,
      provider: userId,
    });
  }

  /**
   * Update a service
   */
  async updateService(serviceId, userId, role, serviceData) {
    const service = await Service.findById(serviceId);
    if (!service) {
      throw new NotFoundError("Service not found.");
    }

    const isOwner = service.provider.toString() === userId.toString();
    if (!isOwner && role !== "admin") {
      throw new ForbiddenError("Not authorised to edit this service.");
    }

    const updated = await Service.findByIdAndUpdate(serviceId, serviceData, {
      new: true,
      runValidators: true,
    });

    return updated;
  }

  /**
   * Delete (soft delete) a service
   */
  async deleteService(serviceId, userId, role) {
    const service = await Service.findById(serviceId);
    if (!service) {
      throw new NotFoundError("Service not found.");
    }

    const isOwner = service.provider.toString() === userId.toString();
    if (!isOwner && role !== "admin") {
      throw new ForbiddenError("Not authorised.");
    }

    service.isActive = false;
    await service.save();

    return service;
  }

  /**
   * Get services owned by a specific provider
   */
  async getProviderServices(providerId) {
    return await Service.find({ provider: providerId }).sort({ createdAt: -1 });
  }
}

module.exports = new ServiceService();
