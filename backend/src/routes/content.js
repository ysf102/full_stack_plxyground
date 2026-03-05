const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db/database');
const { verifyToken } = require('../middleware/auth');
const { validateContent, validatePagination } = require('../middleware/validate');
const router = express.Router();

// GET /api/content — public feed (published only)
router.get('/', validatePagination(100), (req, res) => {
  try {
    const { limit, offset } = req.pagination;
    const { search, creator_id, content_type } = req.query;

    let query = `
      SELECT c.*, cr.name as creator_name, cr.profile_slug, cr.role as creator_role
      FROM content c
      JOIN creators cr ON c.creator_id = cr.id
      WHERE c.is_published = 1
    `;
    const params = [];

    if (search) {
      query += ` AND (c.title LIKE ? OR c.body LIKE ? OR cr.name LIKE ?)`;
      const s = `%${search}%`;
      params.push(s, s, s);
    }
    if (creator_id) { query += ` AND c.creator_id = ?`; params.push(creator_id); }
    if (content_type) { query += ` AND c.content_type = ?`; params.push(content_type); }

    query += ` ORDER BY c.feed_rank_at DESC LIMIT ? OFFSET ?`;
    params.push(limit, offset);

    const rows = db.prepare(query).all(...params);
    const total = db.prepare(`SELECT COUNT(*) as count FROM content WHERE is_published = 1`).get().count;

    res.json({ data: rows, total, limit, offset });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load content' });
  }
});

// GET /api/content/:id
router.get('/:id', (req, res) => {
  try {
    const row = db.prepare(`
      SELECT c.*, cr.name as creator_name, cr.profile_slug, cr.bio as creator_bio
      FROM content c JOIN creators cr ON c.creator_id = cr.id
      WHERE c.id = ? AND c.is_published = 1
    `).get(req.params.id);
    if (!row) return res.status(404).json({ error: 'Content not found' });
    res.json(row);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load content' });
  }
});

// POST /api/content — create (auth required)
router.post('/', verifyToken, validateContent, (req, res) => {
  try {
    const { title, body, media_url, content_type, is_published } = req.body;
    const id = uuidv4();
    const published = is_published ? 1 : 0;

    db.prepare(`
      INSERT INTO content (id, creator_id, content_type, title, body, media_url, is_published, published_at, feed_rank_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, req.user.id, content_type, title.trim(), body || '', media_url, published,
      published ? new Date().toISOString() : null,
      published ? new Date().toISOString() : null
    );

    // Add to moderation queue if not published
    if (!published) {
      db.prepare(`INSERT INTO moderation_queue (id, type, status, title_or_name, submitted_by, entity_id) VALUES (?, 'content', 'pending', ?, ?, ?)`)
        .run(uuidv4(), title, req.user.email, id);
    }

    const created = db.prepare('SELECT * FROM content WHERE id = ?').get(id);
    res.status(201).json({ message: 'Post created successfully', data: created });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create post' });
  }
});

// PUT /api/content/:id — update (owner only)
router.put('/:id', verifyToken, validateContent, (req, res) => {
  try {
    const post = db.prepare('SELECT * FROM content WHERE id = ?').get(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    if (post.creator_id !== req.user.id) return res.status(403).json({ error: 'You can only edit your own posts' });

    const { title, body, media_url, content_type, is_published } = req.body;
    const published = is_published ? 1 : 0;

    db.prepare(`
      UPDATE content SET title=?, body=?, media_url=?, content_type=?, is_published=?,
      published_at=?, feed_rank_at=?, updated_at=datetime('now') WHERE id=?
    `).run(title.trim(), body || '', media_url, content_type, published,
      published ? new Date().toISOString() : null,
      published ? new Date().toISOString() : null,
      req.params.id
    );

    const updated = db.prepare('SELECT * FROM content WHERE id = ?').get(req.params.id);
    res.json({ message: 'Post updated successfully', data: updated });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update post' });
  }
});

// DELETE /api/content/:id — owner only
router.delete('/:id', verifyToken, (req, res) => {
  try {
    const post = db.prepare('SELECT * FROM content WHERE id = ?').get(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    if (post.creator_id !== req.user.id) return res.status(403).json({ error: 'You can only delete your own posts' });

    db.prepare('DELETE FROM content WHERE id = ?').run(req.params.id);
    db.prepare("DELETE FROM moderation_queue WHERE entity_id = ?").run(req.params.id);

    res.json({ message: 'Post deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete post' });
  }
});

module.exports = router;
