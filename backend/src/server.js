const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const db = require('./db');
const { PORT, CORS_ORIGIN, LOCAL_STUB_EMAIL } = require('./config');
const {
  authMiddleware,
  requireRole,
  verifyCreatorLogin,
  verifyBusinessLogin,
  verifyAdminLogin,
} = require('./auth');

const app = express();

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      let isLoopback = false;
      try {
        const u = new URL(origin);
        isLoopback = u.hostname === 'localhost' || u.hostname === '127.0.0.1' || u.hostname === '::1';
      } catch {
        isLoopback = false;
      }
      if (CORS_ORIGIN.length === 0 || CORS_ORIGIN.includes(origin) || isLoopback) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  }),
);
app.use(
  helmet({
    // This backend is an API consumed by separate frontends in dev.
    // Helmet defaults can break local cross-origin fetch + media previews.
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: false,
  }),
);
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
});

function paginatePublic(req, res, next) {
  const page = Math.max(parseInt(req.query.page || '1', 10), 1);
  let limit = parseInt(req.query.limit || '20', 10);
  if (Number.isNaN(limit) || limit < 1 || limit > 100) {
    return res.status(400).json({ error: 'INVALID_PAGINATION' });
  }
  const offset = (page - 1) * limit;
  req.pagination = { page, limit, offset };
  return next();
}

function paginateAdmin(req, res, next) {
  const page = Math.max(parseInt(req.query.page || '1', 10), 1);
  let limit = parseInt(req.query.limit || '100', 10);
  if (Number.isNaN(limit) || limit < 1 || limit > 2000) {
    return res.status(400).json({ error: 'INVALID_PAGINATION' });
  }
  const offset = (page - 1) * limit;
  req.pagination = { page, limit, offset };
  return next();
}

const CONTENT_TYPES = ['article', 'video_embed', 'image_story'];

function validateContentPayload(req, res, next) {
  const { title, body, media_url: mediaUrl, content_type: contentType } = req.body;
  if (!mediaUrl || typeof mediaUrl !== 'string' || !/^https?:\/\//.test(mediaUrl)) {
    return res.status(400).json({ error: 'MEDIA_URL_REQUIRED' });
  }
  if (!CONTENT_TYPES.includes(contentType)) {
    return res.status(400).json({ error: 'INVALID_CONTENT_TYPE' });
  }
  if (!title || !body) {
    return res.status(400).json({ error: 'TITLE_AND_BODY_REQUIRED' });
  }
  if (title.length > 200 || body.length > 8000) {
    return res.status(400).json({ error: 'CONTENT_TOO_LONG' });
  }
  return next();
}

app.get(['/', '/healthz'], (req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/auth/signup', writeLimiter, (req, res) => {
  const { name, email, password, profile_slug: slug } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'MISSING_FIELDS' });
  }
  if (!slug) {
    return res.status(400).json({ error: 'SLUG_REQUIRED' });
  }

  const now = new Date().toISOString();
  const existing = db.prepare('SELECT 1 as x FROM creator_accounts WHERE email = ?').get(email);
  if (existing) {
    return res.status(409).json({ error: 'EMAIL_TAKEN' });
  }

  const bcrypt = require('bcrypt');
  bcrypt
    .hash(password, 10)
    .then((hash) => {
      const creatorStmt = db.prepare(
        `INSERT INTO creators (name, role, bio, location, profile_slug, social_links, is_active, created_at, updated_at)
         VALUES (?, 'CREATOR', '', '', ?, ?, 1, ?, ?)`,
      );
      const result = creatorStmt.run(
        name,
        slug,
        JSON.stringify({}),
        now,
        now,
      );
      const creatorId = result.lastInsertRowid;

      db.prepare(
        `INSERT INTO creator_accounts (creator_id, email, password_hash, is_approved, created_at, updated_at)
         VALUES (?, ?, ?, 1, ?, ?)`,
      ).run(creatorId, email, hash, now, now);

      return res.status(201).json({
        id: creatorId,
        name,
        email,
        profile_slug: slug,
      });
    })
    .catch((err) => {
      // eslint-disable-next-line no-console
      console.error('Signup error', err);
      return res.status(500).json({ error: 'SIGNUP_FAILED' });
    });
});

app.post('/api/auth/login', writeLimiter, async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'MISSING_FIELDS' });
  }
  const result = await verifyCreatorLogin(email, password);
  if (!result.ok) {
    if (result.reason === 'ACCOUNT_SUSPENDED') {
      return res.status(403).json({ error: 'ACCOUNT_SUSPENDED' });
    }
    return res.status(401).json({ error: 'INVALID_CREDENTIALS' });
  }
  return res.json(result);
});

app.post('/api/business/auth/signup', writeLimiter, (req, res) => {
  const { name, email, password, profile_slug: slug } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'MISSING_FIELDS' });
  }
  if (!slug) {
    return res.status(400).json({ error: 'SLUG_REQUIRED' });
  }

  const now = new Date().toISOString();
  const existing = db.prepare('SELECT 1 as x FROM creator_accounts WHERE email = ?').get(email);
  if (existing) {
    return res.status(409).json({ error: 'EMAIL_TAKEN' });
  }

  const bcrypt = require('bcrypt');
  bcrypt
    .hash(password, 10)
    .then((hash) => {
      const creatorStmt = db.prepare(
        `INSERT INTO creators (name, role, bio, location, profile_slug, social_links, is_active, created_at, updated_at)
         VALUES (?, 'BUSINESS', '', '', ?, ?, 1, ?, ?)`,
      );
      const result = creatorStmt.run(
        name,
        slug,
        JSON.stringify({}),
        now,
        now,
      );
      const creatorId = result.lastInsertRowid;

      db.prepare(
        `INSERT INTO creator_accounts (creator_id, email, password_hash, is_approved, created_at, updated_at)
         VALUES (?, ?, ?, 1, ?, ?)`,
      ).run(creatorId, email, hash, now, now);

      return res.status(201).json({
        id: creatorId,
        name,
        email,
        profile_slug: slug,
        role: 'BUSINESS',
      });
    })
    .catch((err) => {
      // eslint-disable-next-line no-console
      console.error('Business signup error', err);
      return res.status(500).json({ error: 'SIGNUP_FAILED' });
    });
});

app.post('/api/business/auth/login', writeLimiter, async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'MISSING_FIELDS' });
  }
  const result = await verifyBusinessLogin(email, password);
  if (!result.ok) {
    if (result.reason === 'ACCOUNT_SUSPENDED') {
      return res.status(403).json({ error: 'ACCOUNT_SUSPENDED' });
    }
    return res.status(401).json({ error: 'INVALID_CREDENTIALS' });
  }
  return res.json(result);
});

app.get('/api/content', paginatePublic, (req, res) => {
  const { limit, offset } = req.pagination;
  const q = (req.query.q || '').toString().trim();
  const base =
    'FROM content c JOIN creators cr ON cr.id = c.creator_id WHERE c.is_published = 1';
  let where = '';
  const params = [];
  if (q) {
    where = ' AND (c.title LIKE ? OR c.body LIKE ? OR cr.name LIKE ?)';
    const like = `%${q}%`;
    params.push(like, like, like);
  }
  const total = db
    .prepare(`SELECT COUNT(*) as c ${base}${where}`)
    .get(...params).c;
  const rows = db
    .prepare(
      `SELECT c.*, cr.name as creator_name, cr.profile_slug
       ${base}${where}
       ORDER BY COALESCE(c.feed_rank_at, c.created_at) DESC
       LIMIT ? OFFSET ?`,
    )
    .all(...params, limit, offset);
  res.json({ total, items: rows, page: req.pagination.page, limit });
});

app.get('/api/content/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!id) return res.status(400).json({ error: 'INVALID_ID' });
  const row = db
    .prepare(
      `SELECT c.*, cr.name as creator_name, cr.profile_slug
       FROM content c
       JOIN creators cr ON cr.id = c.creator_id
       WHERE c.id = ? AND c.is_published = 1`,
    )
    .get(id);
  if (!row) return res.status(404).json({ error: 'NOT_FOUND' });
  return res.json(row);
});

app.post('/api/content', writeLimiter, authMiddleware, validateContentPayload, (req, res) => {
  const creatorId = req.user.sub;
  const { content_type, title, body, media_url } = req.body;
  const now = new Date().toISOString();
  const stmt = db.prepare(
    `INSERT INTO content
     (creator_id, content_type, title, body, media_url, order_priority, is_published,
      published_at, feed_rank_at, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, 0, 0, NULL, NULL, ?, ?)`,
  );
  const result = stmt.run(
    creatorId,
    content_type,
    title,
    body,
    media_url,
    now,
    now,
  );

  const contentId = result.lastInsertRowid;
  const queueStmt = db.prepare(
    `INSERT INTO moderation_queue
     (type, status, title_or_name, submitted_by, report_count, assigned_admin, entity_id, created_at, updated_at)
     VALUES ('content', 'PENDING', ?, ?, 0, NULL, ?, ?, ?)`,
  );
  queueStmt.run(title, String(creatorId), contentId, now, now);

  res.status(201).json({ id: contentId });
});

app.put('/api/content/:id', writeLimiter, authMiddleware, validateContentPayload, (req, res) => {
  const creatorId = req.user.sub;
  const id = parseInt(req.params.id, 10);
  if (!id) return res.status(400).json({ error: 'INVALID_ID' });

  const existing = db
    .prepare('SELECT * FROM content WHERE id = ? AND creator_id = ?')
    .get(id, creatorId);
  if (!existing) {
    return res.status(404).json({ error: 'NOT_FOUND' });
  }
  const { content_type, title, body, media_url } = req.body;
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE content
     SET content_type = ?, title = ?, body = ?, media_url = ?, updated_at = ?
     WHERE id = ?`,
  ).run(content_type, title, body, media_url, now, id);
  return res.json({ ok: true });
});

app.delete('/api/content/:id', writeLimiter, authMiddleware, (req, res) => {
  const creatorId = req.user.sub;
  const id = parseInt(req.params.id, 10);
  if (!id) return res.status(400).json({ error: 'INVALID_ID' });

  const existing = db
    .prepare('SELECT * FROM content WHERE id = ? AND creator_id = ?')
    .get(id, creatorId);
  if (!existing) {
    return res.status(404).json({ error: 'NOT_FOUND' });
  }
  db.prepare('DELETE FROM content WHERE id = ?').run(id);
  return res.json({ ok: true });
});

app.get('/api/creators', paginatePublic, (req, res) => {
  const { limit, offset } = req.pagination;
  const q = (req.query.q || '').toString().trim();
  let where = 'WHERE is_active = 1';
  const params = [];
  if (q) {
    where += ' AND (name LIKE ? OR bio LIKE ? OR location LIKE ?)';
    const like = `%${q}%`;
    params.push(like, like, like);
  }
  const total = db
    .prepare(`SELECT COUNT(*) as c FROM creators ${where}`)
    .get(...params).c;
  const rows = db
    .prepare(
      `SELECT id, name, role, bio, location, profile_slug, social_links, created_at
       FROM creators
       ${where}
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
    )
    .all(...params, limit, offset);
  res.json({ total, items: rows, page: req.pagination.page, limit });
});

app.get('/api/creators/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!id) return res.status(400).json({ error: 'INVALID_ID' });
  const row = db
    .prepare(
      `SELECT id, name, role, bio, location, profile_slug, social_links, created_at
       FROM creators
       WHERE id = ?`,
    )
    .get(id);
  if (!row) return res.status(404).json({ error: 'NOT_FOUND' });
  const posts = db
    .prepare(
      `SELECT * FROM content
       WHERE creator_id = ? AND is_published = 1
       ORDER BY COALESCE(feed_rank_at, created_at) DESC`,
    )
    .all(id);
  res.json({ creator: row, content: posts });
});

app.get('/api/creators/slug/:slug', (req, res) => {
  const slug = (req.params.slug || '').toString();
  const row = db
    .prepare(
      `SELECT id, name, role, bio, location, profile_slug, social_links, created_at
       FROM creators
       WHERE profile_slug = ?`,
    )
    .get(slug);
  if (!row) return res.status(404).json({ error: 'NOT_FOUND' });
  const posts = db
    .prepare(
      `SELECT * FROM content
       WHERE creator_id = ? AND is_published = 1
       ORDER BY COALESCE(feed_rank_at, created_at) DESC`,
    )
    .all(row.id);
  res.json({ creator: row, content: posts });
});

app.get('/api/opportunities', paginatePublic, (req, res) => {
  const { limit, offset } = req.pagination;
  const rows = db
    .prepare(
      `SELECT * FROM opportunities
       WHERE is_published = 1
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
    )
    .all(limit, offset);
  res.json({ items: rows, page: req.pagination.page, limit });
});

app.post('/api/admin/auth/login', writeLimiter, async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'MISSING_FIELDS' });
  }
  const result = await verifyAdminLogin(email, password);
  if (!result.ok) {
    if (result.reason === 'ACCOUNT_SUSPENDED') {
      return res.status(403).json({ error: 'ACCOUNT_SUSPENDED' });
    }
    return res.status(401).json({ error: 'INVALID_CREDENTIALS' });
  }
  return res.json(result);
});

app.get('/api/admin/content', authMiddleware, requireRole('ADMIN'), paginateAdmin, (req, res) => {
  const { limit, offset } = req.pagination;
  const rows = db
    .prepare(
      `SELECT c.*, cr.name as creator_name, cr.profile_slug
       FROM content c
       JOIN creators cr ON cr.id = c.creator_id
       ORDER BY c.created_at DESC
       LIMIT ? OFFSET ?`,
    )
    .all(limit, offset);
  res.json({ items: rows, page: req.pagination.page, limit });
});

app.put(
  '/api/admin/content/:id',
  writeLimiter,
  authMiddleware,
  requireRole('ADMIN'),
  (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!id) return res.status(400).json({ error: 'INVALID_ID' });
  const existing = db.prepare('SELECT * FROM content WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'NOT_FOUND' });

  const { is_published } = req.body || {};
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE content
     SET is_published = ?, published_at = CASE WHEN ? = 1 THEN COALESCE(published_at, ?) ELSE published_at END,
         feed_rank_at = CASE WHEN ? = 1 THEN COALESCE(feed_rank_at, ?) ELSE feed_rank_at END,
         updated_at = ?
     WHERE id = ?`,
  ).run(
    is_published ? 1 : 0,
    is_published ? 1 : 0,
    now,
    is_published ? 1 : 0,
    now,
    now,
    id,
  );

  db.prepare(
    `INSERT INTO audit_log (action_type, actor, target, before_snapshot, after_snapshot, reason, metadata, created_at)
     VALUES ('CONTENT_STATUS_CHANGE', ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    `admin:${req.user.sub}`,
    `content:${id}`,
    JSON.stringify({ is_published: existing.is_published }),
    JSON.stringify({ is_published: is_published ? 1 : 0 }),
    req.body.reason || null,
    null,
    now,
  );

  res.json({ ok: true });
});

app.delete(
  '/api/admin/content/:id',
  writeLimiter,
  authMiddleware,
  requireRole('ADMIN'),
  (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!id) return res.status(400).json({ error: 'INVALID_ID' });
  const existing = db.prepare('SELECT * FROM content WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'NOT_FOUND' });
  db.prepare('DELETE FROM content WHERE id = ?').run(id);
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO audit_log (action_type, actor, target, before_snapshot, after_snapshot, reason, metadata, created_at)
     VALUES ('CONTENT_DELETE', ?, ?, ?, NULL, ?, NULL, ?)`,
  ).run(
    `admin:${req.user.sub}`,
    `content:${id}`,
    JSON.stringify(existing),
    req.body.reason || null,
    now,
  );
  res.json({ ok: true });
});

app.get('/api/admin/users', authMiddleware, requireRole('ADMIN'), paginateAdmin, (req, res) => {
  const { limit, offset } = req.pagination;
  const rows = db
    .prepare(
      `SELECT c.id, c.name, c.role, c.bio, c.location, c.profile_slug, c.is_active,
              ca.email, ca.is_approved, c.created_at
       FROM creators c
       JOIN creator_accounts ca ON ca.creator_id = c.id
       ORDER BY c.created_at DESC
       LIMIT ? OFFSET ?`,
    )
    .all(limit, offset);
  res.json({ items: rows, page: req.pagination.page, limit });
});

app.post(
  '/api/admin/users/:userId/suspend',
  writeLimiter,
  authMiddleware,
  requireRole('ADMIN'),
  (req, res) => {
    const userId = parseInt(req.params.userId, 10);
    if (!userId) return res.status(400).json({ error: 'INVALID_ID' });
    const existing = db.prepare('SELECT * FROM creators WHERE id = ?').get(userId);
    if (!existing) return res.status(404).json({ error: 'NOT_FOUND' });
    const now = new Date().toISOString();
    db.prepare('UPDATE creators SET is_active = 0, updated_at = ? WHERE id = ?').run(now, userId);
    db.prepare(
      `INSERT INTO audit_log (action_type, actor, target, before_snapshot, after_snapshot, reason, metadata, created_at)
       VALUES ('USER_SUSPEND', ?, ?, ?, ?, ?, NULL, ?)`,
    ).run(
      `admin:${req.user.sub}`,
      `creator:${userId}`,
      JSON.stringify({ is_active: existing.is_active }),
      JSON.stringify({ is_active: 0 }),
      req.body.reason || null,
      now,
    );
    return res.json({ ok: true });
  },
);

app.post(
  '/api/admin/users/:userId/role',
  writeLimiter,
  authMiddleware,
  requireRole('ADMIN'),
  (req, res) => {
    const userId = parseInt(req.params.userId, 10);
    const { role } = req.body || {};
    if (!userId || !role) return res.status(400).json({ error: 'INVALID_INPUT' });
    if (!['CREATOR', 'BUSINESS'].includes(role)) {
      return res.status(400).json({ error: 'INVALID_ROLE' });
    }
    const existing = db.prepare('SELECT * FROM creators WHERE id = ?').get(userId);
    if (!existing) return res.status(404).json({ error: 'NOT_FOUND' });
    const now = new Date().toISOString();
    db.prepare('UPDATE creators SET role = ?, updated_at = ? WHERE id = ?').run(role, now, userId);
    db.prepare(
      `INSERT INTO audit_log (action_type, actor, target, before_snapshot, after_snapshot, reason, metadata, created_at)
       VALUES ('USER_ROLE_CHANGE', ?, ?, ?, ?, ?, NULL, ?)`,
    ).run(
      `admin:${req.user.sub}`,
      `creator:${userId}`,
      JSON.stringify({ role: existing.role }),
      JSON.stringify({ role }),
      req.body.reason || null,
      now,
    );
    return res.json({ ok: true });
  },
);

app.post(
  '/api/admin/users/:userId/email-verify',
  writeLimiter,
  authMiddleware,
  requireRole('ADMIN'),
  (req, res) => {
    const userId = parseInt(req.params.userId, 10);
    if (!userId) return res.status(400).json({ error: 'INVALID_ID' });
    const account = db
      .prepare('SELECT * FROM creator_accounts WHERE creator_id = ?')
      .get(userId);
    if (!account) return res.status(404).json({ error: 'NOT_FOUND' });
    const now = new Date().toISOString();
    const newApproved = account.is_approved ? 0 : 1;
    db.prepare('UPDATE creator_accounts SET is_approved = ?, updated_at = ? WHERE id = ?').run(
      newApproved,
      now,
      account.id,
    );
    db.prepare(
      `INSERT INTO audit_log (action_type, actor, target, before_snapshot, after_snapshot, reason, metadata, created_at)
       VALUES ('USER_EMAIL_VERIFY_TOGGLE', ?, ?, ?, ?, ?, NULL, ?)`,
    ).run(
      `admin:${req.user.sub}`,
      `creator_account:${account.id}`,
      JSON.stringify({ is_approved: account.is_approved }),
      JSON.stringify({ is_approved: newApproved }),
      req.body.reason || null,
      now,
    );
    return res.json({ ok: true, is_approved: newApproved });
  },
);

app.post(
  '/api/admin/users/reset-password',
  writeLimiter,
  authMiddleware,
  requireRole('ADMIN'),
  (req, res) => {
  const { email, newPassword } = req.body || {};
  if (!email) return res.status(400).json({ error: 'EMAIL_REQUIRED' });
  const account = db.prepare('SELECT * FROM creator_accounts WHERE email = ?').get(email);
  if (!account) return res.status(404).json({ error: 'NOT_FOUND' });
  const bcrypt = require('bcrypt');
  const passwordToSet =
    typeof newPassword === 'string' && newPassword.length >= 8
      ? newPassword
      : `Reset${Math.random().toString(36).slice(2, 8)}!`;
  bcrypt
    .hash(passwordToSet, 10)
    .then((hash) => {
      const now = new Date().toISOString();
      db.prepare('UPDATE creator_accounts SET password_hash = ?, updated_at = ? WHERE id = ?').run(
        hash,
        now,
        account.id,
      );
      const logPayload = {
        to: email,
        password: passwordToSet,
      };
      if (LOCAL_STUB_EMAIL) {
        // eslint-disable-next-line no-console
        console.log('LOCAL_STUB_EMAIL reset-password', logPayload);
      }
      db.prepare(
        `INSERT INTO audit_log (action_type, actor, target, before_snapshot, after_snapshot, reason, metadata, created_at)
         VALUES ('USER_PASSWORD_RESET', ?, ?, NULL, NULL, ?, ?, ?)`,
      ).run(
        `admin:${req.user.sub}`,
        `creator_account:${account.id}`,
        req.body.reason || null,
        JSON.stringify(logPayload),
        now,
      );
      return res.json({ ok: true, stubbed: LOCAL_STUB_EMAIL });
    })
    .catch((err) => {
      // eslint-disable-next-line no-console
      console.error('Reset password error', err);
      return res.status(500).json({ error: 'RESET_FAILED' });
    });
});

app.get('/api/admin/audit', authMiddleware, requireRole('ADMIN'), paginateAdmin, (req, res) => {
  const { limit, offset } = req.pagination;
  const rows = db
    .prepare(
      `SELECT *
       FROM audit_log
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
    )
    .all(limit, offset);
  res.json({ items: rows, page: req.pagination.page, limit });
});

app.get('/api/admin/audit/export', authMiddleware, requireRole('ADMIN'), (req, res) => {
  const rows = db
    .prepare(
      `SELECT *
       FROM audit_log
       ORDER BY created_at DESC
       LIMIT 5000`,
    )
    .all();
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', 'attachment; filename="audit-log.json"');
  res.send(JSON.stringify(rows));
});

app.get('/api/admin/queue', authMiddleware, requireRole('ADMIN'), paginateAdmin, (req, res) => {
  const { limit, offset } = req.pagination;
  const rows = db
    .prepare(
      `SELECT id, type, status, title_or_name, submitted_by, report_count, assigned_admin, entity_id, created_at, updated_at
       FROM moderation_queue
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
    )
    .all(limit, offset);
  res.json({ items: rows, page: req.pagination.page, limit });
});

app.post(
  '/api/admin/queue/bulk-action',
  writeLimiter,
  authMiddleware,
  requireRole('ADMIN'),
  (req, res) => {
    const { action, ids, assign_to: assignTo } = req.body || {};
    if (!Array.isArray(ids) || ids.length === 0 || !action) {
      return res.status(400).json({ error: 'INVALID_INPUT' });
    }
    const placeholders = ids.map(() => '?').join(',');
    const queueRows = db
      .prepare(
        `SELECT * FROM moderation_queue
         WHERE id IN (${placeholders})`,
      )
      .all(...ids);
    const now = new Date().toISOString();

    const previousState = [];
    const updateQueueStmt = db.prepare(
      'UPDATE moderation_queue SET status = ?, assigned_admin = ?, updated_at = ? WHERE id = ?',
    );
    const updateContentStatusStmt = db.prepare(
      `UPDATE content
       SET is_published = ?, published_at = CASE WHEN ? = 1 THEN COALESCE(published_at, ?) ELSE published_at END,
           feed_rank_at = CASE WHEN ? = 1 THEN COALESCE(feed_rank_at, ?) ELSE feed_rank_at END,
           updated_at = ?
       WHERE id = ?`,
    );
    const deleteContentStmt = db.prepare('DELETE FROM content WHERE id = ?');

    queueRows.forEach((row) => {
      previousState.push(row);
      if (row.type === 'content') {
        if (action === 'APPROVE') {
          updateContentStatusStmt.run(1, 1, now, 1, now, now, row.entity_id);
          updateQueueStmt.run('APPROVED', assignTo || null, now, row.id);
        } else if (action === 'REJECT') {
          updateQueueStmt.run('REJECTED', assignTo || null, now, row.id);
        } else if (action === 'DELETE') {
          deleteContentStmt.run(row.entity_id);
          updateQueueStmt.run('DELETED', assignTo || null, now, row.id);
        } else if (action === 'ASSIGN') {
          updateQueueStmt.run(row.status, assignTo || null, now, row.id);
        }
      }
    });

    const undoWindowExpiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
    const bulkId = db
      .prepare(
        `INSERT INTO bulk_action_log (admin, action_type, target_type, target_ids, previous_state, undo_window_expires_at, created_at)
         VALUES (?, ?, 'moderation_queue', ?, ?, ?, ?)`,
      )
      .run(
        `admin:${req.user.sub}`,
        action,
        JSON.stringify(ids),
        JSON.stringify(previousState),
        undoWindowExpiresAt,
        now,
      ).lastInsertRowid;

    res.json({ ok: true, bulk_action_id: bulkId, undo_window_expires_at: undoWindowExpiresAt });
  },
);

app.post(
  '/api/admin/queue/bulk-action/undo',
  writeLimiter,
  authMiddleware,
  requireRole('ADMIN'),
  (req, res) => {
    const { bulk_action_id: bulkId } = req.body || {};
    if (!bulkId) return res.status(400).json({ error: 'INVALID_INPUT' });
    const log = db
      .prepare(
        `SELECT *
         FROM bulk_action_log
         WHERE id = ?`,
      )
      .get(bulkId);
    if (!log) return res.status(404).json({ error: 'NOT_FOUND' });
    if (log.undone_at) return res.status(400).json({ error: 'ALREADY_UNDONE' });
    if (log.undo_window_expires_at && log.undo_window_expires_at < new Date().toISOString()) {
      return res.status(400).json({ error: 'UNDO_WINDOW_EXPIRED' });
    }
    const previousState = JSON.parse(log.previous_state || '[]');
    const updateQueueStmt = db.prepare(
      'UPDATE moderation_queue SET status = ?, title_or_name = ?, submitted_by = ?, report_count = ?, assigned_admin = ?, entity_id = ?, created_at = ?, updated_at = ? WHERE id = ?',
    );
    previousState.forEach((row) => {
      updateQueueStmt.run(
        row.status,
        row.title_or_name,
        row.submitted_by,
        row.report_count,
        row.assigned_admin,
        row.entity_id,
        row.created_at,
        row.updated_at,
        row.id,
      );
    });
    const now = new Date().toISOString();
    db.prepare('UPDATE bulk_action_log SET undone_at = ? WHERE id = ?').run(now, bulkId);
    res.json({ ok: true });
  },
);

app.get('/api/admin/analytics', authMiddleware, requireRole('ADMIN'), (req, res) => {
  const totalCreators = db
    .prepare("SELECT COUNT(*) as c FROM creators WHERE role = 'CREATOR'")
    .get().c;
  const totalBusinesses = db
    .prepare("SELECT COUNT(*) as c FROM creators WHERE role = 'BUSINESS'")
    .get().c;
  const totalContent = db.prepare('SELECT COUNT(*) as c FROM content').get().c;
  const publishedContent = db
    .prepare('SELECT COUNT(*) as c FROM content WHERE is_published = 1')
    .get().c;
  const pendingContent = db
    .prepare('SELECT COUNT(*) as c FROM content WHERE is_published = 0')
    .get().c;

  const sevenDaysAgo = new Date(Date.now() - 7 * 86400000).toISOString();
  const lastSevenDays = db
    .prepare(
      `SELECT substr(created_at, 1, 10) as day, COUNT(*) as count
       FROM content
       WHERE created_at >= ?
       GROUP BY day
       ORDER BY day ASC`,
    )
    .all(sevenDaysAgo);

  res.json({
    kpis: {
      totalCreators,
      totalBusinesses,
      totalContent,
      publishedContent,
      pendingContent,
    },
    lastSevenDays,
  });
});

app.get('/api/admin/alerts', authMiddleware, requireRole('ADMIN'), (req, res) => {
  const recentContent = db
    .prepare(
      `SELECT id, title, created_at
       FROM content
       ORDER BY created_at DESC
       LIMIT 20`,
    )
    .all();
  const recentUsers = db
    .prepare(
      `SELECT id, name, created_at
       FROM creators
       ORDER BY created_at DESC
       LIMIT 20`,
    )
    .all();
  res.json({
    source: 'real',
    content: recentContent,
    users: recentUsers,
  });
});

app.use((err, req, res, next) => {
  // eslint-disable-next-line no-console
  console.error('Unhandled error', err);
  if (res.headersSent) {
    return next(err);
  }
  return res.status(500).json({ error: 'SERVER_ERROR' });
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Backend listening on http://localhost:${PORT}`);
});

