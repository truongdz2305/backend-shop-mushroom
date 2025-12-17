// models/product.model.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const ProductSchema = new Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String },
    shortDescription: { type: String },
    category: { type: String, index: true },
    tags: { type: [String], default: [], index: true },
    images: { type: [String], default: [] },
    priceRange: {
      min: { type: Number },
      max: { type: Number },
    },
    seo: {
      title: { type: String },
      description: { type: String },
      keywords: { type: [String], default: [] },
    },
    active: { type: Boolean, default: true, index: true },
    featured: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

/* ------------ 🔎 Indexes gợi ý (thực dụng) ------------ */

ProductSchema.index({ slug: 1 }, { unique: true, name: 'uniq_slug' });

ProductSchema.index(
  { active: 1, category: 1, createdAt: -1 },
  { name: 'active_category_createdAt' }
);

ProductSchema.index(
  { active: 1, featured: 1, createdAt: -1 },
  { name: 'active_featured_createdAt' }
);

ProductSchema.index(
  { active: 1, 'priceRange.min': 1 },
  { name: 'active_price_min' }
);
ProductSchema.index(
  { active: 1, 'priceRange.max': 1 },
  { name: 'active_price_max' }
);

ProductSchema.index(
  {
    name: 'text',
    tags: 'text',
    shortDescription: 'text',
    description: 'text',
  },
  {
    weights: { name: 10, tags: 5, shortDescription: 3, description: 1 },
    name: 'product_text',
    default_language: 'none',
  }
);

const ProductModel =
  mongoose.models.Product || mongoose.model('Product', ProductSchema);

module.exports = { ProductModel };
