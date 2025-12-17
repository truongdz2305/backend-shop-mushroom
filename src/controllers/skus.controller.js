// controllers/skus.controller.js
const mongoose = require('mongoose');
const { ProductService } = require('../services/product.service');

async function addSkusForProduct(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ error: { code: 'INVALID_ID', message: 'ID không hợp lệ' } });
    }

    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    const pid = new mongoose.Types.ObjectId(id);

    const docs = items
      .map((x) => ({
        productId: pid,
        sku: String(x.sku ?? '').trim(),
        price: Number(x.price),
        weight: x.weight == null ? undefined : Number(x.weight),
        stock: x.stock == null ? 0 : Number(x.stock),
        active: x.active === false ? false : true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }))
      .filter((x) => x.sku && Number.isFinite(x.price));

    if (!docs.length) {
      return res
        .status(400)
        .json({ error: { code: 'EMPTY', message: 'Không có SKU hợp lệ' } });
    }

    const result = await mongoose.connection
      .collection('skus')
      .insertMany(docs, { ordered: false });

    await ProductService.updatePriceRange(id);

    return res.status(201).json({
      insertedCount: result.insertedCount,
      insertedIds: Object.values(result.insertedIds),
    });
  } catch (err) {
    if (err && err.code === 11000) {
      return res
        .status(409)
        .json({ error: { code: 'SKU_DUPLICATE', message: 'SKU trùng' } });
    }
    next(err);
  }
}

async function toggleSkuActive(req, res, next) {
  try {
    const { id, skuId } = req.params;
    const { active } = req.body || {};
    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(skuId)
    ) {
      return res
        .status(400)
        .json({ error: { code: 'INVALID_ID', message: 'ID không hợp lệ' } });
    }

    const r = await mongoose.connection.collection('skus').updateOne(
      {
        _id: new mongoose.Types.ObjectId(skuId),
        productId: new mongoose.Types.ObjectId(id),
      },
      { $set: { active: !!active, updatedAt: new Date() } }
    );
    if (!r.matchedCount) {
      return res
        .status(404)
        .json({ error: { code: 'NOT_FOUND' } });
    }

    await ProductService.updatePriceRange(id);
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
}

async function deleteSku(req, res, next) {
  try {
    const { id, skuId } = req.params;
    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(skuId)
    ) {
      return res
        .status(400)
        .json({ error: { code: 'INVALID_ID', message: 'ID không hợp lệ' } });
    }

    const r = await mongoose.connection.collection('skus').deleteOne({
      _id: new mongoose.Types.ObjectId(skuId),
      productId: new mongoose.Types.ObjectId(id),
    });
    if (!r.deletedCount) {
      return res
        .status(404)
        .json({ error: { code: 'NOT_FOUND' } });
    }

    await ProductService.updatePriceRange(id);
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
}

module.exports = {
  addSkusForProduct,
  toggleSkuActive,
  deleteSku,
};
