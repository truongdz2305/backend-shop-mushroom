// src/middlewares/security.js
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { json, urlencoded } = require('express');

function applySecurity(app) {
  app.disable('x-powered-by');
  app.use(helmet());

  const allowlist = (process.env.CORS_ALLOWLIST || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin) return cb(null, true); // request từ chính server (curl, postman, SSR, v.v.)
        if (allowlist.includes(origin)) return cb(null, true);
        return cb(new Error('CORS_NOT_ALLOWED'));
      },
      credentials: true,
    })
  );

  // Body parsers (note: webhook route phải dùng raw trong app.js)
  app.use(urlencoded({ extended: false, limit: '1mb' }));
  app.use(json({ limit: '1mb' }));

  // Rate-limit login
  const windowMs = 15 * 60 * 1000;
  const max = Number(process.env.RATE_LIMIT_LOGIN || 10);

  app.use(
    '/auth/login',
    rateLimit({
      windowMs,
      max,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );
}

module.exports = { applySecurity };
