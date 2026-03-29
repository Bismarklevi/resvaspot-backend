/**
 * resvaspot/backend/src/routes/products.js
 */

const express = require("express");
const router  = express.Router();
const { protect, authorize } = require("../middleware/auth");
const validate = require("../middleware/validate");
const {
  createProductSchema,
  updateProductSchema,
  productQuerySchema,
} = require("../validation/productValidation");

const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

// Public
router.get("/",    validate(productQuerySchema), getProducts);
router.get("/:id", getProduct);

// Protected — provider/admin only
router.post  ("/",    protect, authorize("provider", "admin"), validate(createProductSchema), createProduct);
router.patch ("/:id", protect, authorize("provider", "admin"), validate(updateProductSchema), updateProduct);
router.delete("/:id", protect, authorize("provider", "admin"), deleteProduct);

module.exports = router;
