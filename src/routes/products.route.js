// routes/products.route.js
const express = require('express');
const { requireAuth } = require('../middlewares/auth');
const { requireRole } = require('../middlewares/rbac');
const {
  listProducts,
  getProductById,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  searchProducts,
  getFeaturedProducts,
  getProductsByCategory,
} = require('../controllers/product.controller');
const {
  addSkusForProduct,
  toggleSkuActive,
  deleteSku,
} = require('../controllers/skus.controller');

const router = express.Router();

// Public routes
router.get('/', listProducts);
router.get('/id/:id', getProductById);
router.get('/search', searchProducts);
router.get('/featured', getFeaturedProducts);
router.get('/category/:categorySlug', getProductsByCategory);
router.get('/slug/:slug', getProduct);

// ✅ Alias cho GET /products/:id (đặt sau các route tĩnh ở trên)
router.get('/:id', getProductById);

// Admin routes
router.post('/', requireAuth, requireRole('admin'), createProduct);
router.put('/:id', requireAuth, requireRole('admin'), updateProduct);
router.delete('/:id', requireAuth, requireRole('admin'), deleteProduct);

// Nested SKU endpoints (giữ đúng như TS)
router.post('/:id/skus', addSkusForProduct);
router.patch('/:id/skus/:skuId/active', toggleSkuActive);
router.delete('/:id/skus/:skuId', deleteSku);

module.exports = router;
