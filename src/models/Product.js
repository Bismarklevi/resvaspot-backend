/**
 * resvaspot/backend/src/models/Product.js
 *
 * Marketplace products. The frontend marketplace.js filters by
 * category (data-category attribute) and searches by name.
 * Categories should match those used in marketplace.html data-filter-chip values.
 */

const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },
    description: {
      type: String,
      default: "",
      maxlength: [500, "Description too long"],
    },
    // Matches data-category values in marketplace.html filter chips
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: ["hair", "barbering", "skincare", "nails", "laundry", "accessories"],
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },
    stock: {
      type: Number,
      default: 0,
      min: 0,
    },
    imageUrl: {
      type: String,
      default: null,
    },
    badge: {
      type: String,
      default: null, // e.g. "Best Seller", "New"
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    rating: {
      average: { type: Number, default: 0 },
      count:   { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

// ── Full-text search index ────────────────────────────────────────────────────
productSchema.index({ name: "text", description: "text" });
productSchema.index({ category: 1, isActive: 1 });

productSchema.set("toJSON", {
  transform: (_, obj) => { delete obj.__v; return obj; },
});

module.exports = mongoose.model("Product", productSchema);
