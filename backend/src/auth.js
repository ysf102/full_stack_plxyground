const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const db = require('./db');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('./config');

function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'AUTH_REQUIRED' });
  }
  const token = header.slice('Bearer '.length);
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'INVALID_TOKEN' });
  }
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({ error: 'FORBIDDEN' });
    }
    return next();
  };
}

async function verifyCreatorLogin(email, password) {
  const row = db
    .prepare(
      `SELECT ca.id as account_id, ca.password_hash, ca.is_approved,
              c.id as creator_id, c.name, c.role, c.is_active, c.profile_slug
       FROM creator_accounts ca
       JOIN creators c ON c.id = ca.creator_id
       WHERE ca.email = ?`,
    )
    .get(email);

  if (!row) {
    return { ok: false, reason: 'INVALID_CREDENTIALS' };
  }
  if (!row.is_approved || !row.is_active) {
    return { ok: false, reason: 'ACCOUNT_SUSPENDED' };
  }
  const match = await bcrypt.compare(password, row.password_hash);
  if (!match) {
    return { ok: false, reason: 'INVALID_CREDENTIALS' };
  }
  const token = signToken({
    sub: row.creator_id,
    role: row.role,
    kind: 'creator',
  });
  return {
    ok: true,
    token,
    creator: {
      id: row.creator_id,
      name: row.name,
      role: row.role,
      profile_slug: row.profile_slug,
      email,
    },
  };
}

async function verifyAdminLogin(email, password) {
  const row = db
    .prepare(
      `SELECT id, email, password_hash, role, is_active
       FROM admins
       WHERE email = ?`,
    )
    .get(email);
  if (!row) {
    return { ok: false, reason: 'INVALID_CREDENTIALS' };
  }
  if (!row.is_active || row.role !== 'ADMIN') {
    return { ok: false, reason: 'ACCOUNT_SUSPENDED' };
  }
  const match = await bcrypt.compare(password, row.password_hash);
  if (!match) {
    return { ok: false, reason: 'INVALID_CREDENTIALS' };
  }
  const token = signToken({
    sub: row.id,
    role: row.role,
    kind: 'admin',
  });
  return {
    ok: true,
    token,
    admin: {
      id: row.id,
      email: row.email,
      role: row.role,
    },
  };
}

async function verifyBusinessLogin(email, password) {
  const row = db
    .prepare(
      `SELECT ca.id as account_id, ca.password_hash, ca.is_approved,
              c.id as business_id, c.name, c.role, c.is_active, c.profile_slug
       FROM creator_accounts ca
       JOIN creators c ON c.id = ca.creator_id
       WHERE ca.email = ? AND c.role = 'BUSINESS'`,
    )
    .get(email);

  if (!row) {
    return { ok: false, reason: 'INVALID_CREDENTIALS' };
  }
  if (!row.is_approved || !row.is_active) {
    return { ok: false, reason: 'ACCOUNT_SUSPENDED' };
  }
  const match = await bcrypt.compare(password, row.password_hash);
  if (!match) {
    return { ok: false, reason: 'INVALID_CREDENTIALS' };
  }
  const token = signToken({
    sub: row.business_id,
    role: 'BUSINESS',
    kind: 'business',
  });
  return {
    ok: true,
    token,
    business: {
      id: row.business_id,
      name: row.name,
      role: 'BUSINESS',
      profile_slug: row.profile_slug,
      email,
    },
  };
}

module.exports = {
  authMiddleware,
  requireRole,
  verifyCreatorLogin,
  verifyBusinessLogin,
  verifyAdminLogin,
};

