const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const db = require('../db/database');
const { verifyToken, requireRole } = require('../middleware/auth');
const { validatePagination } = require('../middleware/validate');
const router = express.Router();

const adminAuth = [verifyToken, requireRole('ADMIN')];

// POST /api/admin/auth/login
router.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });

    const admin = db.prepare('SELECT * FROM admins WHERE email = ? AND is_active = 1').get(email.toLowerCase());
    if (!admin) return res.status(401).json({ error: 'Invalid credentials' });

    const match = await bcrypt.compare(password, admin.password_hash);
    if (!match) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign(
      { id: admin.id, email: admin.email, role: 'ADMIN' },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    // Audit log
    db.prepare(`INSERT INTO audit_log (id, action_type, actor, target) VALUES (?, 'ADMIN_LOGIN', ?, ?)`)
      .run(uuidv4(), admin.email, admin.email);

    res.json({ message: 'Signed in successfully', token, admin: { id: admin.id, email: admin.email, role: admin.role } });
  } catch (err) {
    res.status(500).json({ error: 'Login failed' });
  }
});

// GET /api/admin/queue
router.get('/queue', ...adminAuth, validatePagination(2000), (req, res) => {
  try {
    const { limit, offset } = req.pagination;
    const { status, type } = req.query;
    let query = `SELECT * FROM moderation_queue WHERE 1=1`;
    const params = [];
    if (status) { query += ` AND status = ?`; params.push(status); }
    if (type) { query += ` AND type = ?`; params.push(type); }
    query += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
    params.push(limit, offset);
    const rows = db.prepare(query).all(...params);
    const total = db.prepare('SELECT COUNT(*) as count FROM moderation_queue').get().count;
    res.json({ data: rows, total });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load queue' });
  }
});

// POST /api/admin/queue/bulk-action
router.post('/queue/bulk-action', ...adminAuth, (req, res) => {
  try {
    const { action, ids, reason } = req.body;
    if (!action || !ids || !ids.length) return res.status(400).json({ error: 'action and ids are required' });

    const allowed = ['approve', 'reject', 'delete'];
    if (!allowed.includes(action)) return res.status(400).json({ error: 'Invalid action' });

    const prevStates = ids.map(id => db.prepare('SELECT * FROM moderation_queue WHERE id = ?').get(id));

    if (action === 'delete') {
      ids.forEach(id => db.prepare('DELETE FROM moderation_queue WHERE id = ?').run(id));
    } else {
      ids.forEach(id => {
        const status = action === 'approve' ? 'approved' : 'rejected';
        db.prepare(`UPDATE moderation_queue SET status=?, updated_at=datetime('now') WHERE id=?`).run(status, id);
        if (action === 'approve') {
          const item = db.prepare('SELECT * FROM moderation_queue WHERE id = ?').get(id);
          if (item && item.entity_id) {
            db.prepare(`UPDATE content SET is_published=1, published_at=datetime('now'), feed_rank_at=datetime('now') WHERE id=?`).run(item.entity_id);
          }
        }
      });
    }

    // Bulk action log
    const bulkId = uuidv4();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
    db.prepare(`INSERT INTO bulk_action_log (id, admin, action_type, target_type, target_ids, previous_state, undo_window_expires_at) VALUES (?, ?, ?, 'queue', ?, ?, ?)`)
      .run(bulkId, req.user.email, action, JSON.stringify(ids), JSON.stringify(prevStates), expiresAt);

    db.prepare(`INSERT INTO audit_log (id, action_type, actor, target, reason) VALUES (?, ?, ?, ?, ?)`)
      .run(uuidv4(), `BULK_${action.toUpperCase()}`, req.user.email, `${ids.length} queue items`, reason || '');

    res.json({ message: `Bulk ${action} applied to ${ids.length} items`, bulk_action_id: bulkId });
  } catch (err) {
    res.status(500).json({ error: 'Bulk action failed' });
  }
});

// GET /api/admin/content
router.get('/content', ...adminAuth, validatePagination(2000), (req, res) => {
  try {
    const { limit, offset } = req.pagination;
    const rows = db.prepare(`
      SELECT c.*, cr.name as creator_name, cr.profile_slug
      FROM content c JOIN creators cr ON c.creator_id = cr.id
      ORDER BY c.created_at DESC LIMIT ? OFFSET ?
    `).all(limit, offset);
    const total = db.prepare('SELECT COUNT(*) as count FROM content').get().count;
    res.json({ data: rows, total });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load content' });
  }
});

// PUT /api/admin/content/:id
router.put('/content/:id', ...adminAuth, (req, res) => {
  try {
    const { is_published, title, body, media_url } = req.body;
    const post = db.prepare('SELECT * FROM content WHERE id = ?').get(req.params.id);
    if (!post) return res.status(404).json({ error: 'Content not found' });

    const before = { ...post };
    db.prepare(`UPDATE content SET is_published=?, title=?, body=?, media_url=?, updated_at=datetime('now') WHERE id=?`)
      .run(is_published !== undefined ? (is_published ? 1 : 0) : post.is_published, title || post.title, body || post.body, media_url || post.media_url, req.params.id);

    if (is_published) {
      db.prepare(`UPDATE moderation_queue SET status='approved', updated_at=datetime('now') WHERE entity_id=?`).run(req.params.id);
    }

    const after = db.prepare('SELECT * FROM content WHERE id = ?').get(req.params.id);
    db.prepare(`INSERT INTO audit_log (id, action_type, actor, target, before_snapshot, after_snapshot) VALUES (?, 'CONTENT_UPDATED', ?, ?, ?, ?)`)
      .run(uuidv4(), req.user.email, `Post: ${post.title}`, JSON.stringify(before), JSON.stringify(after));

    res.json({ message: 'Content updated', data: after });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update content' });
  }
});

// DELETE /api/admin/content/:id
router.delete('/content/:id', ...adminAuth, (req, res) => {
  try {
    const post = db.prepare('SELECT * FROM content WHERE id = ?').get(req.params.id);
    if (!post) return res.status(404).json({ error: 'Content not found' });
    db.prepare('DELETE FROM content WHERE id = ?').run(req.params.id);
    db.prepare('DELETE FROM moderation_queue WHERE entity_id = ?').run(req.params.id);
    db.prepare(`INSERT INTO audit_log (id, action_type, actor, target) VALUES (?, 'CONTENT_DELETED', ?, ?)`)
      .run(uuidv4(), req.user.email, `Post: ${post.title}`);
    res.json({ message: 'Content deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete content' });
  }
});

// GET /api/admin/users
router.get('/users', ...adminAuth, validatePagination(2000), (req, res) => {
  try {
    const { search } = req.query;
    let query = `SELECT cr.*, ca.email, ca.email_verified, ca.is_approved FROM creators cr LEFT JOIN creator_accounts ca ON ca.creator_id = cr.id WHERE 1=1`;
    const params = [];
    if (search) { query += ` AND (cr.name LIKE ? OR ca.email LIKE ?)`; const s = `%${search}%`; params.push(s, s); }
    query += ` ORDER BY cr.created_at DESC`;
    const rows = db.prepare(query).all(...params);
    res.json({ data: rows });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load users' });
  }
});

// POST /api/admin/users/:userId/suspend
router.post('/users/:userId/suspend', ...adminAuth, (req, res) => {
  try {
    const { reason } = req.body;
    const user = db.prepare('SELECT * FROM creators WHERE id = ?').get(req.params.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (user.role === 'ADMIN') return res.status(403).json({ error: 'Cannot suspend an admin account' });

    db.prepare(`UPDATE creators SET is_suspended=1, updated_at=datetime('now') WHERE id=?`).run(req.params.userId);
    db.prepare(`INSERT INTO audit_log (id, action_type, actor, target, reason) VALUES (?, 'USER_SUSPENDED', ?, ?, ?)`)
      .run(uuidv4(), req.user.email, user.name, reason || '');

    res.json({ message: `${user.name} has been suspended` });
  } catch (err) {
    res.status(500).json({ error: 'Failed to suspend user' });
  }
});

// POST /api/admin/users/:userId/reactivate
router.post('/users/:userId/reactivate', ...adminAuth, (req, res) => {
  try {
    const user = db.prepare('SELECT * FROM creators WHERE id = ?').get(req.params.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    db.prepare(`UPDATE creators SET is_suspended=0, updated_at=datetime('now') WHERE id=?`).run(req.params.userId);
    db.prepare(`INSERT INTO audit_log (id, action_type, actor, target) VALUES (?, 'USER_REACTIVATED', ?, ?)`)
      .run(uuidv4(), req.user.email, user.name);
    res.json({ message: `${user.name} has been reactivated` });
  } catch (err) {
    res.status(500).json({ error: 'Failed to reactivate user' });
  }
});

// PUT /api/admin/users/:userId/role
router.put('/users/:userId/role', ...adminAuth, (req, res) => {
  try {
    const { role, reason } = req.body;
    const allowed = ['creator', 'business', 'fan'];
    if (!allowed.includes(role)) return res.status(400).json({ error: 'Invalid role' });

    const user = db.prepare('SELECT * FROM creators WHERE id = ?').get(req.params.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    db.prepare(`UPDATE creators SET role=?, updated_at=datetime('now') WHERE id=?`).run(role, req.params.userId);
    db.prepare(`INSERT INTO audit_log (id, action_type, actor, target, before_snapshot, after_snapshot, reason) VALUES (?, 'ROLE_CHANGED', ?, ?, ?, ?, ?)`)
      .run(uuidv4(), req.user.email, user.name, JSON.stringify({ role: user.role }), JSON.stringify({ role }), reason || '');

    res.json({ message: `Role updated to ${role}` });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update role' });
  }
});

// POST /api/admin/users/:userId/email-verify
router.post('/users/:userId/email-verify', ...adminAuth, (req, res) => {
  try {
    db.prepare(`UPDATE creator_accounts SET email_verified=1, updated_at=datetime('now') WHERE creator_id=?`).run(req.params.userId);
    db.prepare(`INSERT INTO audit_log (id, action_type, actor, target) VALUES (?, 'EMAIL_VERIFIED', ?, ?)`)
      .run(uuidv4(), req.user.email, req.params.userId);
    res.json({ message: 'Email marked as verified' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to verify email' });
  }
});

// POST /api/admin/users/reset-password
router.post('/users/reset-password', ...adminAuth, async (req, res) => {
  try {
    const { userId, new_password } = req.body;
    if (!new_password || new_password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters' });
    const hash = await bcrypt.hash(new_password, 10);
    db.prepare(`UPDATE creator_accounts SET password_hash=?, updated_at=datetime('now') WHERE creator_id=?`).run(hash, userId);
    db.prepare(`INSERT INTO audit_log (id, action_type, actor, target) VALUES (?, 'PASSWORD_RESET', ?, ?)`)
      .run(uuidv4(), req.user.email, userId);
    res.json({ message: 'Password reset successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to reset password' });
  }
});

// GET /api/admin/audit
router.get('/audit', ...adminAuth, validatePagination(2000), (req, res) => {
  try {
    const { limit, offset } = req.pagination;
    const rows = db.prepare('SELECT * FROM audit_log ORDER BY created_at DESC LIMIT ? OFFSET ?').all(limit, offset);
    const total = db.prepare('SELECT COUNT(*) as count FROM audit_log').get().count;
    res.json({ data: rows, total });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load audit log' });
  }
});

// GET /api/admin/audit/export
router.get('/audit/export', ...adminAuth, (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM audit_log ORDER BY created_at DESC').all();
    const csv = ['id,action_type,actor,target,reason,created_at',
      ...rows.map(r => `"${r.id}","${r.action_type}","${r.actor}","${r.target || ''}","${r.reason || ''}","${r.created_at}"`)
    ].join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="audit_log.csv"');
    res.send(csv);
  } catch (err) {
    res.status(500).json({ error: 'Export failed' });
  }
});

// GET /api/admin/analytics
router.get('/analytics', ...adminAuth, (req, res) => {
  try {
    const totalCreators = db.prepare(`SELECT COUNT(*) as count FROM creators WHERE role='creator'`).get().count;
    const totalBusinesses = db.prepare(`SELECT COUNT(*) as count FROM creators WHERE role='business'`).get().count;
    const totalContent = db.prepare('SELECT COUNT(*) as count FROM content').get().count;
    const publishedContent = db.prepare('SELECT COUNT(*) as count FROM content WHERE is_published=1').get().count;
    const pendingContent = db.prepare('SELECT COUNT(*) as count FROM content WHERE is_published=0').get().count;
    const last7Days = db.prepare(`SELECT COUNT(*) as count FROM content WHERE created_at >= datetime('now', '-7 days')`).get().count;
    const suspendedUsers = db.prepare('SELECT COUNT(*) as count FROM creators WHERE is_suspended=1').get().count;

    // Weekly trend
    const weeklyTrend = db.prepare(`
      SELECT date(created_at) as day, COUNT(*) as count
      FROM content WHERE created_at >= datetime('now', '-7 days')
      GROUP BY date(created_at) ORDER BY day ASC
    `).all();

    res.json({
      kpis: { totalCreators, totalBusinesses, totalContent, publishedContent, pendingContent, last7Days, suspendedUsers },
      weeklyTrend,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load analytics' });
  }
});

// GET /api/admin/alerts
router.get('/alerts', ...adminAuth, (req, res) => {
  try {
    const recentUsers = db.prepare(`
      SELECT cr.id, cr.name, cr.role, cr.created_at, ca.email
      FROM creators cr LEFT JOIN creator_accounts ca ON ca.creator_id = cr.id
      ORDER BY cr.created_at DESC LIMIT 10
    `).all().map(u => ({ type: 'new_user', message: `New ${u.role} signup: ${u.name}`, time: u.created_at, data: u }));

    const recentContent = db.prepare(`
      SELECT c.id, c.title, c.content_type, c.created_at, cr.name as creator_name
      FROM content c JOIN creators cr ON c.creator_id = cr.id
      ORDER BY c.created_at DESC LIMIT 10
    `).all().map(c => ({ type: 'new_content', message: `New ${c.content_type}: "${c.title}" by ${c.creator_name}`, time: c.created_at, data: c }));

    const alerts = [...recentUsers, ...recentContent]
      .sort((a, b) => new Date(b.time) - new Date(a.time))
      .slice(0, 20);

    res.json({ data: alerts });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load alerts' });
  }
});

// PUT /api/admin/security/password
router.put('/security/password', ...adminAuth, async (req, res) => {
  try {
    const { current_password, new_password } = req.body;
    if (!new_password || new_password.length < 8) return res.status(400).json({ error: 'New password must be at least 8 characters' });

    const admin = db.prepare('SELECT * FROM admins WHERE id = ?').get(req.user.id);
    const match = await bcrypt.compare(current_password, admin.password_hash);
    if (!match) return res.status(401).json({ error: 'Current password is incorrect' });

    const hash = await bcrypt.hash(new_password, 10);
    db.prepare(`UPDATE admins SET password_hash=?, updated_at=datetime('now') WHERE id=?`).run(hash, req.user.id);
    db.prepare(`INSERT INTO audit_log (id, action_type, actor, target) VALUES (?, 'ADMIN_PASSWORD_CHANGED', ?, ?)`)
      .run(uuidv4(), req.user.email, req.user.email);

    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update password' });
  }
});

// GET /api/opportunities
router.get('/opportunities', (req, res) => {
  try {
    const rows = db.prepare(`
      SELECT o.*, cr.name as creator_name, cr.profile_slug
      FROM opportunities o JOIN creators cr ON o.creator_id = cr.id
      WHERE o.is_published = 1 ORDER BY o.created_at DESC
    `).all();
    res.json({ data: rows });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load opportunities' });
  }
});

module.exports = router;
