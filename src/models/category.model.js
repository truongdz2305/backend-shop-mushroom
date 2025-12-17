// models/category.model.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const CategorySchema = new Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String },
    parent: { type: Schema.Types.ObjectId, ref: 'Category' },
    image: { type: String },
    active: { type: Boolean, default: true, index: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const CategoryModel =
  mongoose.models.Category || mongoose.model('Category', CategorySchema);

module.exports = { CategoryModel };
