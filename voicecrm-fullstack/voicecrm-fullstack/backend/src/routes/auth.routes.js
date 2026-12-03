const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const asyncHandler = require('../utils/asyncHandler');
const { ApiError, nextId } = require('../utils/helpers');
const { requireAuth } = require('../middleware/auth');
const store = require('../data/store');

const router = express.Router();

function signToken(userId) {
  return jwt.sign({ sub: userId }, process.env.JWT_SECRET || 'voicecrm-demo-secret-change-me', { expiresIn: '7d' });
}

// POST /api/auth/login
router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) throw new ApiError('Email and password are required.', 422);

    const user = store.users.find((u) => u.email.toLowerCase() === String(email).toLowerCase());
    if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
      throw new ApiError('Incorrect email or password.', 401);
    }

    const token = signToken(user.id);
    res.json({ user: store.toPublicUser(user), token });
  })
);

// POST /api/auth/signup
router.post(
  '/signup',
  asyncHandler(async (req, res) => {
    const { fullName, companyName, email, password } = req.body || {};
    if (!fullName || !email || !password) throw new ApiError('Full name, email, and password are required.', 422);
    if (store.users.some((u) => u.email.toLowerCase() === String(email).toLowerCase())) {
      throw new ApiError('An account with that email already exists.', 409);
    }

    let companyId = 'company-1';
    if (companyName) {
      const company = { id: nextId('company'), name: companyName, industry: 'General', plan: 'Starter', timezone: 'Asia/Kolkata' };
      store.companies.push(company);
      companyId = company.id;
    }

    const user = {
      id: nextId('user'),
      fullName,
      email,
      passwordHash: bcrypt.hashSync(password, 8),
      role: 'Admin',
      companyId,
    };
    store.users.push(user);

    const token = signToken(user.id);
    res.status(201).json({ user: store.toPublicUser(user), token });
  })
);

// POST /api/auth/forgot-password
router.post(
  '/forgot-password',
  asyncHandler(async (req, res) => {
    const { email } = req.body || {};
    if (!email) throw new ApiError('Email is required.', 422);
    // Demo: no real email provider wired up (would cost money) — always report success.
    res.json({ sent: true });
  })
);

// GET /api/auth/me
router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = store.users.find((u) => u.id === req.userId);
    if (!user) throw new ApiError('User not found.', 404);
    res.json({ user: store.toPublicUser(user) });
  })
);

module.exports = router;
