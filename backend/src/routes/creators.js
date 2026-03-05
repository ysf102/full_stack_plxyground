const express = require('express');
const db = require('../db/database');
const { verifyToken } = require('../middleware/auth');
const router = express.Router();

// GET /api/creators
router.get('/', (req, res) => {
  try {
    const { search, role } = req.query;
    let query = `SELECT c.*, ca.email FROM creators c LEFT JOIN creator_accounts ca ON ca.creator_id = c.id WHERE c.is_active = 1`;
    const params = [];
    if (search) { query += ` AND (c.name LIKE ? OR c.bio LIKE ? OR c.profile_slug LIKE ?)`; const s = `%${search}%`; params.push(s,s,s); }
    if (role) { query += ` AND c.role = ?`; params.push(role); }
    query += ` ORDER BY c.created_at DESC`;
    const rows = db.prepare(query).all(...params);
    res.json({ data: rows });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load creators' });
  }
});

// GET /api/creators/:id
router.get('/:id', (req, res) => {
  try {
    const creator = db.prepare('SELECT * FROM creators WHERE id = ? AND is_active = 1').get(req.params.id);
    if (!creator) return res.status(404).json({ error: 'Creator not found' });
    const posts = db.prepare('SELECT * FROM content WHERE creator_id = ? AND is_published = 1 ORDER BY created_at DESC').all(req.params.id);
    res.json({ ...creator, posts });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load creator' });
  }
});

// GET /api/creators/slug/:slug
router.get('/slug/:slug', (req, res) => {
  try {
    const creator = db.prepare('SELECT * FROM creators WHERE profile_slug = ? AND is_active = 1').get(req.params.slug);
    if (!creator) return res.status(404).json({ error: 'Creator not found' });
    const posts = db.prepare('SELECT * FROM content WHERE creator_id = ? AND is_published = 1 ORDER BY created_at DESC').all(creator.id);
    res.json({ ...creator, posts });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load creator' });
  }
});

// PUT /api/creators/me — update own profile
router.put('/me', verifyToken, (req, res) => {
  try {
    const { name, bio, location, social_links } = req.body;
    db.prepare(`UPDATE creators SET name=?, bio=?, location=?, social_links=?, updated_at=datetime('now') WHERE id=?`)
      .run(name || '', bio || '', location || '', JSON.stringify(social_links || {}), req.user.id);
    const updated = db.prepare('SELECT * FROM creators WHERE id = ?').get(req.user.id);
    res.json({ message: 'Profile updated', data: updated });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// GET /api/creators/me/content — own content
router.get('/me/content', verifyToken, (req, res) => {
  try {
    const posts = db.prepare('SELECT * FROM content WHERE creator_id = ? ORDER BY created_at DESC').all(req.user.id);
    res.json({ data: posts });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load your content' });
  }
});

module.exports = router;
