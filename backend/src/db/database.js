const Database = require('better-sqlite3');
const path = require('path');
require('dotenv').config();

const DB_PATH = process.env.DATABASE_URL || './plxyground.db';
const db = new Database(path.resolve(DB_PATH));

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ── SCHEMA ─────────────────────────────────────────────────

db.exec(`
  CREATE TABLE IF NOT EXISTS admins (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT DEFAULT 'ADMIN',
    is_active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS creators (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    role TEXT DEFAULT 'creator',
    bio TEXT,
    location TEXT,
    profile_slug TEXT UNIQUE,
    social_links TEXT DEFAULT '{}',
    is_active INTEGER DEFAULT 1,
    is_suspended INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS creator_accounts (
    id TEXT PRIMARY KEY,
    creator_id TEXT NOT NULL REFERENCES creators(id),
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    is_approved INTEGER DEFAULT 1,
    email_verified INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS content (
    id TEXT PRIMARY KEY,
    creator_id TEXT NOT NULL REFERENCES creators(id),
    content_type TEXT NOT NULL CHECK(content_type IN ('article','video_embed','image_story')),
    title TEXT NOT NULL,
    body TEXT,
    media_url TEXT NOT NULL,
    order_priority INTEGER DEFAULT 0,
    is_published INTEGER DEFAULT 0,
    published_at TEXT,
    feed_rank_at TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS opportunities (
    id TEXT PRIMARY KEY,
    creator_id TEXT REFERENCES creators(id),
    title TEXT NOT NULL,
    role_type TEXT,
    body TEXT,
    requirements TEXT,
    benefits TEXT,
    is_published INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS moderation_queue (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    title_or_name TEXT,
    submitted_by TEXT,
    report_count INTEGER DEFAULT 0,
    assigned_admin TEXT,
    entity_id TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS audit_log (
    id TEXT PRIMARY KEY,
    action_type TEXT NOT NULL,
    actor TEXT NOT NULL,
    target TEXT,
    before_snapshot TEXT,
    after_snapshot TEXT,
    reason TEXT,
    metadata TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS bulk_action_log (
    id TEXT PRIMARY KEY,
    admin TEXT NOT NULL,
    action_type TEXT NOT NULL,
    target_type TEXT,
    target_ids TEXT,
    previous_state TEXT,
    undo_window_expires_at TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    undone_at TEXT
  );

  -- Indexes for performance
  CREATE INDEX IF NOT EXISTS idx_content_published ON content(is_published);
  CREATE INDEX IF NOT EXISTS idx_content_creator ON content(creator_id);
  CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_log(created_at);
  CREATE INDEX IF NOT EXISTS idx_queue_status ON moderation_queue(status);
`);

module.exports = db;
