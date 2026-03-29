/**
 * resvaspot/backend/src/services/productService.js
 * ─────────────────────────────────────────────────────────────
 * Business logic for marketplace products.
 * ─────────────────────────────────────────────────────────────
 */

const Product = require("../models/Product");
const { NotFoundError, ForbiddenError } = require("../utils/errors");

class ProductService {
  /**
   * Get all products with filtering, sorting, and pagination
   */
  async getProducts(query = {}) {
    const filter = { isActive: true };

    if (query.category) {
      filter.category = query.category.toLowerCase();
    }

    if (query.search) {
      filter.$or = [
        { name: { $regex: query.search, $options: "i" } },
        { description: { $regex: query.search, $options: "i" } },
      ];
    }

    // Pagination
    const page = Math.max(1, parseInt(query.page) || 1);
    const limit = Math.min(50, parseInt(query.limit) || 12);
    const skip = (page - 1) * limit;

    // Sort
    const sortMap = {
      newest: { createdAt: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      popular: { "rating.count": -1 },
    };
    const sort = sortMap[query.sort] || { createdAt: -1 };

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate("seller", "name")
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Product.countDocuments(filter),
    ]);

    return { products, total, page, limit };
  }

  /**
   * Get a single product by ID
   */
  async getProductById(productId) {
    const product = await Product.findById(productId).populate("seller", "name email");

    if (!product || !product.isActive) {
      throw new NotFoundError("Product not found.");
    }

    return product;
  }

  /**
   * Create a new product
   */
  async createProduct(userId, productData) {
    return await Product.create({
      ...productData,
      seller: userId,
    });
  }

  /**
   * Update a product
   */
  async updateProduct(productId, userId, role, productData) {
    const product = await Product.findById(productId);
    if (!product) {
      throw new NotFoundError("Product not found.");
    }

    const isOwner = product.seller?.toString() === userId.toString();
    if (!isOwner && role !== "admin") {
      throw new ForbiddenError("Not authorised to update this product.");
    }

    const updated = await Product.findByIdAndUpdate(productId, productData, {
      new: true,
      runValidators: true,
    });

    return updated;
  }

  /**
   * Delete (soft delete) a product
   */
  async deleteProduct(productId, userId, role) {
    const product = await Product.findById(productId);
    if (!product) {
      throw new NotFoundError("Product not found.");
    }

    const isOwner = product.seller?.toString() === userId.toString();
    if (!isOwner && role !== "admin") {
      throw new ForbiddenError("Not authorised.");
    }

    product.isActive = false;
    await product.save();

    return product;
  }
}

module.exports = new ProductService();
