// src/controllers/auth.controller.js
const { registerSchema, loginSchema } = require('../validators/auth.schema');
const { registerUser, verifyLogin } = require('../services/auth.service');
const { UserModel } = require('../models/user.model');
const {
  attachSessionCookie,
  clearSessionCookie,
  sessionConfig,
} = require('../utils/session');

function errorResponse(res, code, message, status = 400) {
  return res.status(status).json({
    error: {
      code,
      message,
      traceId: res.locals.traceId || '',
    },
  });
}

async function register(req, res, next) {
  try {
    const input = registerSchema.parse(req.body);
    const user = await registerUser(input);

    // Gắn cookie phiên (HMAC)
    const token = attachSessionCookie(res, { id: user.id, roles: user.roles });
    const metadata = sessionConfig.clientMetadata;

    res.status(201).json({
      user: {
        id: user.id,
        email: user.email,
        roles: Array.isArray(user.roles) ? user.roles : [],
      },
      session: {
        token,
        cookie: {
          name: metadata.name,
          path: metadata.path,
          sameSite: metadata.sameSite,
          secure: metadata.secure,
          httpOnly: metadata.httpOnly,
          maxAgeMs: metadata.maxAgeMs,
          maxAgeSeconds: metadata.maxAgeSeconds,
        },
      },
    });
  } catch (err) {
    if (err && err.name === 'ZodError') {
      return errorResponse(res, 'VALIDATION_ERROR', 'Invalid payload', 422);
    }
    if (err && err.message === 'EMAIL_EXISTS') {
      return errorResponse(res, 'EMAIL_EXISTS', 'Email already registered', 409);
    }
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const input = loginSchema.parse(req.body);
    const user = await verifyLogin(input);

    const token = attachSessionCookie(res, { id: user.id, roles: user.roles });
    const metadata = sessionConfig.clientMetadata;

    res.json({
      user: {
        id: user.id,
        email: user.email,
        roles: Array.isArray(user.roles) ? user.roles : [],
      },
      session: {
        token,
        cookie: {
          name: metadata.name,
          path: metadata.path,
          sameSite: metadata.sameSite,
          secure: metadata.secure,
          httpOnly: metadata.httpOnly,
          maxAgeMs: metadata.maxAgeMs,
          maxAgeSeconds: metadata.maxAgeSeconds,
        },
      },
    });
  } catch (err) {
    if (err && err.name === 'ZodError') {
      return errorResponse(res, 'VALIDATION_ERROR', 'Invalid payload', 422);
    }
    if (err && err.message === 'INVALID_CREDENTIALS') {
      return errorResponse(res, 'UNAUTHORIZED', 'Invalid credentials', 401);
    }
    next(err);
  }
}

async function logout(_req, res) {
  clearSessionCookie(res);
  res.json({ ok: true });
}

async function me(req, res, next) {
  try {
    // auth middleware sẽ gắn req.user
    const user = req.user;
    if (!user || !user.id) {
      return errorResponse(res, 'UNAUTHORIZED', 'Authentication required', 401);
    }

    const doc = await UserModel.findById(user.id).lean();
    if (!doc || Array.isArray(doc)) {
      return errorResponse(res, 'NOT_FOUND', 'User not found', 404);
    }

    const roles = Array.isArray(doc.roles)
      ? doc.roles.filter((r) => typeof r === 'string')
      : [];

    res.json({
      user: {
        id: String(doc._id),
        email: typeof doc.email === 'string' ? doc.email : '',
        roles,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  register,
  login,
  logout,
  me,
};
