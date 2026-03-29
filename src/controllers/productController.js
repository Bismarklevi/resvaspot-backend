/**
 * resvaspot/backend/src/controllers/productController.js
 * ─────────────────────────────────────────────────────────────
 * Product controller using ProductService for business logic.
 * ─────────────────────────────────────────────────────────────
 */

const productService = require("../services/productService");
const { successResponse, paginatedResponse } = require("../utils/response");

// ── GET /api/products ─────────────────────────────────────────
exports.getProducts = async (req, res, next) => {
  try {
    const { products, total, page, limit } = await productService.getProducts(req.query);
    paginatedResponse(res, products, products.length, total, page, limit, "Products retrieved successfully");
  } catch (err) {
    next(err);
  }
};

// ── GET /api/products/:id ─────────────────────────────────────
exports.getProduct = async (req, res, next) => {
  try {
    const product = await productService.getProductById(req.params.id);
    successResponse(res, product, "Product retrieved successfully");
  } catch (err) {
    next(err);
  }
};

// ── POST /api/products ────────────────────────────────────────
exports.createProduct = async (req, res, next) => {
  try {
    const product = await productService.createProduct(req.user._id, req.body);
    successResponse(res, product, "Product created successfully", 201);
  } catch (err) {
    next(err);
  }
};

// ── PATCH /api/products/:id ───────────────────────────────────
exports.updateProduct = async (req, res, next) => {
  try {
    const product = await productService.updateProduct(req.params.id, req.user._id, req.user.role, req.body);
    successResponse(res, product, "Product updated successfully");
  } catch (err) {
    next(err);
  }
};

// ── DELETE /api/products/:id ──────────────────────────────────
exports.deleteProduct = async (req, res, next) => {
  try {
    await productService.deleteProduct(req.params.id, req.user._id, req.user.role);
    successResponse(res, null, "Product removed from marketplace successfully");
  } catch (err) {
    next(err);
  }
};
