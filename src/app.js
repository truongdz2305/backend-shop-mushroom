// apps/api/src/app.js
const { stripeWebhook } = require('./controllers/webhook.controller');
const express = require('express');
require('dotenv/config');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');

const { mongoStateLabel } = require('./utils/mongo-state');
const { applySecurity } = require('./middlewares/security');

const authRoutes = require('./routes/auth.route');
const orderRoutes = require('./routes/orders.route');
const productsRoutes = require('./routes/products.route');
const categoriesRoutes = require('./routes/categories.route');

const app = express();

/**
 * Stripe webhook:
 *  - PHẢI đọc raw body trước mọi body-parser
 *  - Không dùng express.json() cho route này
 */
app.post(
  '/webhooks/stripe',
  express.raw({ type: '*/*' }),
  (req, _res, next) => {
    req.rawBody = req.body; // Buffer này dùng trong stripeWebhook
    next();
  },
  stripeWebhook
);

/**
 * Health / readiness endpoints (no auth).
 */
app.get('/live', (_req, res) => {
  res.json({
    ok: true,
    now: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

app.get('/ready', (_req, res) => {
  const stateNum = mongoose.connection.readyState; // 0..3
  const stateLbl = mongoStateLabel(stateNum);
  const ready = stateNum === 1; // 1 = connected

  res.status(ready ? 200 : 503).json({
    ok: ready,
    now: new Date().toISOString(),
    mongo: { state: stateLbl, code: stateNum },
  });
});

app.get('/health', async (_req, res) => {
  const stateNum = mongoose.connection.readyState;
  const stateLbl = mongoStateLabel(stateNum);

  let mongoOk = false;
  try {
    if (stateNum === 1 && mongoose.connection.db) {
      const r = await mongoose.connection.db.admin().ping();
      mongoOk = r?.ok === 1;
    }
  } catch {
    mongoOk = false;
  }

  const ok = mongoOk;
  res.status(ok ? 200 : 503).json({
    ok,
    now: new Date().toISOString(),
    uptime: process.uptime(),
    mongo: { state: stateLbl, code: stateNum, ok: mongoOk },
  });
});

/**
 * Security middlewares (helmet / cors / rate-limit / v.v.).
 */
applySecurity(app);

app.use(cookieParser());

/**
 * JSON parser CHO MỌI ROUTE TRỪ /webhooks/stripe
 */
app.use((req, res, next) => {
  if (req.originalUrl === '/webhooks/stripe') {
    return next();
  }
  return express.json()(req, res, next);
});

/**
 * Application routes
 */
app.use('/auth', authRoutes);
app.use('/products', productsRoutes);
app.use('/categories', categoriesRoutes);
app.use('/', orderRoutes);

module.exports = app;
