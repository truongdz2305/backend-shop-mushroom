// src/routes/auth.route.js
const express = require('express');
const { login, logout, register, me } = require('../controllers/auth.controller');
const { requireAuth } = require('../middlewares/auth');
const { forgotPassword, resetPassword } = require('../controllers/password-reset.controller');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);
router.get('/me', requireAuth, me);

router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

module.exports = router;
