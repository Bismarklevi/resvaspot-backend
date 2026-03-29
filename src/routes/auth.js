/**
 * resvaspot/backend/src/routes/auth.js
 */

const express = require("express");
const router  = express.Router();
const { protect } = require("../middleware/auth");
const validate = require("../middleware/validate");
const {
  registerSchema,
  loginSchema,
  updateProfileSchema,
  changePasswordSchema,
} = require("../validation/authValidation");

const {
  register,
  login,
  getMe,
  updateMe,
  changePassword,
} = require("../controllers/authController");

// Public
router.post("/register", validate(registerSchema), register);
router.post("/login",    validate(loginSchema),    login);

// Protected
router.get   ("/me",       protect, getMe);
router.patch ("/me",       protect, validate(updateProfileSchema), updateMe);
router.patch ("/password", protect, validate(changePasswordSchema), changePassword);

module.exports = router;
