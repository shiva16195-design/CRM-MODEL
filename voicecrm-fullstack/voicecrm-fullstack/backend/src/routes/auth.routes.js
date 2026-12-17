const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const asyncHandler = require('../utils/asyncHandler');
const { ApiError, nextId } = require('../utils/helpers');
const { requireAuth } = require('../middleware/auth');
const store = require('../data/store');
const database = require('../data/database');
const supabaseConfig = require('../config/supabase');

const router = express.Router();

function signToken(userId) {
  return jwt.sign({ sub: userId }, process.env.JWT_SECRET || 'change-this-secret', { expiresIn: '7d' });
}

// POST /api/auth/login
router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const email = database.normalizeEmail(req.body?.email);
    const password = req.body?.password;
    if (!email || !password) throw new ApiError('Email and password are required.', 422);

    if (supabaseConfig.isConfigured()) {
      const { data, error } = await supabaseConfig.supabase.auth.signInWithPassword({ email, password });
      if (error) {
        const message = error.message?.toLowerCase().includes('invalid login')
          ? 'No matching account was found, or the email/password is incorrect. Create an account or verify the credentials.'
          : error.message || 'Unable to sign in.';
        throw new ApiError(message, 401);
      }
      if (!data?.user) throw new ApiError('Unable to verify your account.', 401);
      const publicUser = {
        id: data.user.id,
        fullName: data.user.user_metadata?.fullName || data.user.email?.split('@')[0] || 'User',
        email: data.user.email,
        role: 'Admin',
        companyId: data.user.user_metadata?.companyId || '',
      };
      const token = signToken(publicUser.id);
      return res.json({ user: publicUser, token });
    }

    const user = database.findUserByEmail(email);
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
    const { fullName, companyName, password } = req.body || {};
    const email = database.normalizeEmail(req.body?.email);
    if (!fullName || !email || !password) throw new ApiError('Full name, email, and password are required.', 422);

    if (supabaseConfig.isConfigured()) {
      const { data, error } = await supabaseConfig.supabase.auth.signUp({
        email,
        password,
        options: {
          data: { fullName: fullName.trim(), companyName: companyName?.trim() || '' },
        },
      });
      if (error) {
        if (error.status === 422) throw new ApiError(error.message || 'Unable to create account.', 422);
        throw new ApiError(error.message || 'Unable to create account.', 400);
      }
      if (!data?.user) throw new ApiError('Unable to create account.', 400);
      const publicUser = {
        id: data.user.id,
        fullName: fullName.trim(),
        email: data.user.email || email,
        role: 'Admin',
        companyId: data.user.user_metadata?.companyId || '',
      };
      const token = signToken(publicUser.id);
      return res.status(201).json({ user: publicUser, token });
    }
    if (database.findUserByEmail(email)) {
      throw new ApiError('An account with that email already exists.', 409);
    }

    let companyId = 'company-1';
    if (companyName) {
      const company = { id: nextId('company'), name: companyName, industry: 'General', plan: 'Starter', timezone: 'Asia/Kolkata' };
      database.createCompany(company);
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
    database.createUser(user);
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
    res.json({ sent: false, message: 'Password reset email is not configured.' });
  })
);

// GET /api/auth/me
router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    if (supabaseConfig.isConfigured()) {
      const { data, error } = await supabaseConfig.supabase.auth.admin.getUserById(req.userId);
      if (!error && data?.user) {
        return res.json({
          user: {
            id: data.user.id,
            fullName: data.user.user_metadata?.fullName || data.user.email?.split('@')[0] || 'User',
            email: data.user.email,
            role: 'Admin',
            companyId: data.user.user_metadata?.companyId || '',
          },
        });
      }
    }
    const user = database.findUserById(req.userId);
    if (!user) throw new ApiError('User not found.', 404);
    res.json({ user: store.toPublicUser(user) });
  })
);

module.exports = router;
