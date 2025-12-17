// validators/auth.schema.js
const { z } = require('zod');

const registerSchema = z.object({
  email: z.string().email().max(200),
  password: z.string().min(8).max(200),
});

const loginSchema = z.object({
  email: z.string().email().max(200),
  password: z.string().min(8).max(200),
});

module.exports = {
  registerSchema,
  loginSchema,
};
