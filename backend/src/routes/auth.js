const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const db = require('../db/database');
const router = express.Router();

// POST /api/auth/signup
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password, profile_slug, bio, location } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }

    const existing = db.prepare('SELECT id FROM creator_accounts WHERE email = ?').get(email.toLowerCase());
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const slug = profile_slug || name.toLowerCase().replace(/\s+/g, '') + uuidv4().slice(0, 6);
    const slugExists = db.prepare('SELECT id FROM creators WHERE profile_slug = ?').get(slug);
    if (slugExists) {
      return res.status(409).json({ error: 'Username already taken' });
    }

    const hash = await bcrypt.hash(password, 10);
    const creatorId = uuidv4();
    const accountId = uuidv4();

    db.prepare(`INSERT INTO creators (id, name, role, bio, location, profile_slug, social_links, is_active) VALUES (?, ?, 'creator', ?, ?, ?, '{}', 1)`)
      .run(creatorId, name.trim(), bio || null, location || null, slug);

    db.prepare(`INSERT INTO creator_accounts (id, creator_id, email, password_hash, is_approved, email_verified) VALUES (?, ?, ?, ?, 1, 0)`)
      .run(accountId, creatorId, email.toLowerCase(), hash);

    const token = jwt.sign(
      { id: creatorId, email: email.toLowerCase(), role: 'creator', name },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.status(201).json({
      message: 'Account created successfully',
      token,
      user: { id: creatorId, name, email: email.toLowerCase(), role: 'creator', profile_slug: slug }
    });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const account = db.prepare('SELECT * FROM creator_accounts WHERE email = ?').get(email.toLowerCase());
    if (!account) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const creator = db.prepare('SELECT * FROM creators WHERE id = ?').get(account.creator_id);
    if (!creator) {
      return res.status(401).json({ error: 'Account not found' });
    }

    if (creator.is_suspended) {
      return res.status(403).json({ error: 'Your account has been suspended. Please contact support.', code: 'ACCOUNT_SUSPENDED' });
    }

    const match = await bcrypt.compare(password, account.password_hash);
    if (!match) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { id: creator.id, email: account.email, role: creator.role, name: creator.name },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      message: 'Signed in successfully',
      token,
      user: { id: creator.id, name: creator.name, email: account.email, role: creator.role, profile_slug: creator.profile_slug }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// POST /api/business/auth/signup
router.post('/business/signup', async (req, res) => {
  try {
    const { name, email, password, profile_slug, bio, location } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }

    const existing = db.prepare('SELECT id FROM creator_accounts WHERE email = ?').get(email.toLowerCase());
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const slug = profile_slug || name.toLowerCase().replace(/\s+/g, '') + uuidv4().slice(0, 6);
    const hash = await bcrypt.hash(password, 10);
    const creatorId = uuidv4();
    const accountId = uuidv4();

    db.prepare(`INSERT INTO creators (id, name, role, bio, location, profile_slug, social_links, is_active) VALUES (?, ?, 'business', ?, ?, ?, '{}', 1)`)
      .run(creatorId, name.trim(), bio || null, location || null, slug);

    db.prepare(`INSERT INTO creator_accounts (id, creator_id, email, password_hash, is_approved, email_verified) VALUES (?, ?, ?, ?, 1, 0)`)
      .run(accountId, creatorId, email.toLowerCase(), hash);

    const token = jwt.sign(
      { id: creatorId, email: email.toLowerCase(), role: 'business', name },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.status(201).json({
      message: 'Business account created successfully',
      token,
      user: { id: creatorId, name, email: email.toLowerCase(), role: 'business', profile_slug: slug }
    });
  } catch (err) {
    console.error('Business signup error:', err);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// POST /api/business/auth/login
router.post('/business/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const account = db.prepare('SELECT * FROM creator_accounts WHERE email = ?').get(email.toLowerCase());
    if (!account) return res.status(401).json({ error: 'Invalid email or password' });

    const creator = db.prepare('SELECT * FROM creators WHERE id = ?').get(account.creator_id);
    if (!creator || creator.role !== 'business') {
      return res.status(401).json({ error: 'No business account found with this email' });
    }
    if (creator.is_suspended) {
      return res.status(403).json({ error: 'Your account has been suspended. Please contact support.', code: 'ACCOUNT_SUSPENDED' });
    }

    const match = await bcrypt.compare(password, account.password_hash);
    if (!match) return res.status(401).json({ error: 'Invalid email or password' });

    const token = jwt.sign(
      { id: creator.id, email: account.email, role: 'business', name: creator.name },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({ message: 'Signed in successfully', token, user: { id: creator.id, name: creator.name, email: account.email, role: 'business', profile_slug: creator.profile_slug } });
  } catch (err) {
    console.error('Business login error:', err);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

module.exports = router;
