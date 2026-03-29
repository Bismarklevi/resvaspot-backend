/**
 * resvaspot/backend/src/routes/services.js
 */

const express = require("express");
const router  = express.Router();
const { protect, authorize } = require("../middleware/auth");
const validate = require("../middleware/validate");
const {
  createServiceSchema,
  updateServiceSchema,
  serviceQuerySchema,
} = require("../validation/serviceValidation");

const {
  getServices,
  getService,
  createService,
  updateService,
  deleteService,
  getMyServices,
} = require("../controllers/serviceController");

// Public routes
router.get("/",    validate(serviceQuerySchema), getServices);
router.get("/:id", getService);

// Protected routes
router.get("/provider/mine", protect, authorize("provider", "admin"), getMyServices);
router.post("/",             protect, authorize("provider", "admin"), validate(createServiceSchema), createService);
router.patch("/:id",         protect, authorize("provider", "admin"), validate(updateServiceSchema), updateService);
router.delete("/:id",        protect, authorize("provider", "admin"), deleteService);

module.exports = router;
