// controllers/category.controller.js
const { CategoryModel } = require('../models/category.model');
const mongoose = require('mongoose');

// Giữ import routes phòng khi file đó có side-effect
require('../routes/categories.route');

async function listCategories(req, res, next) {
  try {
    const categories = await CategoryModel.find()
      .sort({ sortOrder: 1, name: 1 })
      .lean();
    res.json({ items: categories });
  } catch (error) {
    next(error);
  }
}

async function getCategoryById(req, res, next) {
  try {
    const { id } = req.params;

    // ✅ Kiểm tra id hợp lệ (tránh CastError)
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        error: { code: 'INVALID_ID', message: 'ID danh mục không hợp lệ' },
      });
    }

    const doc = await CategoryModel.findById(id).lean();
    if (!doc) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Không tìm thấy danh mục' },
      });
    }

    res.json(doc);
  } catch (e) {
    next(e);
  }
}

async function getCategoryBySlug(req, res, next) {
  try {
    const doc = await CategoryModel.findOne({ slug: req.params.slug }).lean();
    if (!doc) {
      return res.status(404).json({ error: 'Category not found' });
    }
    res.json(doc);
  } catch (e) {
    next(e);
  }
}

async function createCategory(req, res, next) {
  try {
    const category = new CategoryModel(req.body);
    await category.save();
    res.status(201).json(category);
  } catch (error) {
    next(error);
  }
}

async function updateCategory(req, res, next) {
  try {
    const { id } = req.params;
    const category = await CategoryModel.findByIdAndUpdate(id, req.body, {
      new: true,
    });
    if (!category) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Category not found' },
      });
    }
    res.json(category);
  } catch (error) {
    next(error);
  }
}

async function deleteCategory(req, res, next) {
  try {
    const { id } = req.params;
    const deleted = await CategoryModel.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Category not found' },
      });
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listCategories,
  getCategoryById,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
};
