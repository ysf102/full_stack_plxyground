const bcrypt = require('bcrypt');
const db = require('./db');

function runMigrations() {
  db.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS creators (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'CREATOR',
      bio TEXT,
      location TEXT,
      profile_slug TEXT UNIQUE NOT NULL,
      social_links TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS creator_accounts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      creator_id INTEGER NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      is_approved INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (creator_id) REFERENCES creators(id)
    );

    CREATE TABLE IF NOT EXISTS content (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      creator_id INTEGER NOT NULL,
      content_type TEXT NOT NULL,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      media_url TEXT NOT NULL,
      order_priority INTEGER DEFAULT 0,
      is_published INTEGER NOT NULL DEFAULT 0,
      published_at TEXT,
      feed_rank_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (creator_id) REFERENCES creators(id)
    );

    CREATE TABLE IF NOT EXISTS opportunities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      creator_id INTEGER,
      title TEXT NOT NULL,
      role_type TEXT,
      body TEXT NOT NULL,
      requirements TEXT,
      benefits TEXT,
      is_published INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (creator_id) REFERENCES creators(id)
    );

    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'ADMIN',
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS moderation_queue (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      status TEXT NOT NULL,
      title_or_name TEXT NOT NULL,
      submitted_by TEXT,
      report_count INTEGER NOT NULL DEFAULT 0,
      assigned_admin TEXT,
      entity_id INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      action_type TEXT NOT NULL,
      actor TEXT NOT NULL,
      target TEXT NOT NULL,
      before_snapshot TEXT,
      after_snapshot TEXT,
      reason TEXT,
      metadata TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS bulk_action_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      admin TEXT NOT NULL,
      action_type TEXT NOT NULL,
      target_type TEXT NOT NULL,
      target_ids TEXT NOT NULL,
      previous_state TEXT,
      undo_window_expires_at TEXT,
      created_at TEXT NOT NULL,
      undone_at TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_content_published ON content(is_published, created_at);
    CREATE INDEX IF NOT EXISTS idx_content_creator ON content(creator_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_audit_created_at ON audit_log(created_at);
    CREATE INDEX IF NOT EXISTS idx_queue_status ON moderation_queue(status, created_at);
  `);
}

async function runSeeds() {
  const now = new Date().toISOString();

  const adminCount = db.prepare('SELECT COUNT(*) as c FROM admins').get().c;
  if (adminCount === 0) {
    const adminHash = await bcrypt.hash('Internet2026@', 10);
    db.prepare(
      `INSERT INTO admins (email, password_hash, role, is_active, created_at, updated_at)
       VALUES (?, ?, 'ADMIN', 1, ?, ?)`
    ).run('admin@plxyground.local', adminHash, now, now);
  }

  const creatorCount = db.prepare('SELECT COUNT(*) as c FROM creators').get().c;
  if (creatorCount === 0) {
    const creators = [
      {
        name: 'Sarah Johnson',
        role: 'CREATOR',
        email: 'sarahjohnson@plxyground.local',
        slug: 'sarah-johnson',
      },
      {
        name: 'Nike Brand',
        role: 'BUSINESS',
        email: 'nike@plxyground.local',
        slug: 'nike',
      },
    ];

    const creatorStmt = db.prepare(
      `INSERT INTO creators (name, role, bio, location, profile_slug, social_links, is_active, created_at, updated_at)
       VALUES (@name, @role, @bio, @location, @profile_slug, @social_links, 1, @created_at, @updated_at)`
    );
    const accountStmt = db.prepare(
      `INSERT INTO creator_accounts (creator_id, email, password_hash, is_approved, created_at, updated_at)
       VALUES (?, ?, ?, 1, ?, ?)`
    );

    const passwordHash = await bcrypt.hash('Password1!', 10);

    const mediaUrls = [
      'https://images.unsplash.com/photo-1517649763962-0c623066013b',
      'https://images.unsplash.com/photo-1517649763962-0c623066013b',
      'https://images.unsplash.com/photo-1519125323398-675f0ddb6308',
      'https://images.unsplash.com/photo-1521412644187-c49fa049e84d',
      'https://images.unsplash.com/photo-1461897104016-0b3b00cc81ee',
    ];

    const contentStmt = db.prepare(
      `INSERT INTO content
       (creator_id, content_type, title, body, media_url, order_priority, is_published,
        published_at, feed_rank_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const queueStmt = db.prepare(
      `INSERT INTO moderation_queue
       (type, status, title_or_name, submitted_by, report_count, assigned_admin, entity_id, created_at, updated_at)
       VALUES ('content', ?, ?, ?, 0, NULL, ?, ?, ?)`
    );

    creators.forEach((c, index) => {
      const creatorResult = creatorStmt.run({
        name: c.name,
        role: c.role,
        bio: c.role === 'CREATOR' ? 'Play-by-play breakdowns and training notes.' : 'Global sports brand.',
        location: 'Online',
        profile_slug: c.slug,
        social_links: JSON.stringify({
          twitter: 'https://twitter.com/example',
          instagram: 'https://instagram.com/example',
        }),
        created_at: now,
        updated_at: now,
      });

      const creatorId = creatorResult.lastInsertRowid;
      accountStmt.run(creatorId, c.email, passwordHash, now, now);

      for (let i = 0; i < 5; i += 1) {
        const isPublished = i % 2 === 0;
        const createdAt = new Date(Date.now() - (index * 5 + i) * 86400000).toISOString();
        const publishedAt = isPublished ? createdAt : null;

        const contentTypes = ['article', 'video_embed', 'image_story'];
        const type = contentTypes[(index * 5 + i) % contentTypes.length];

        const title = `Game insights #${i + 1} by ${c.name}`;
        const body = `Detailed breakdown of the latest game, training notes, and behind-the-scenes prep for post #${
          i + 1
        }. Varied length body to exercise full-body rendering in feeds and admin.`;

        const result = contentStmt.run(
          creatorId,
          type,
          title,
          body,
          mediaUrls[(index * 5 + i) % mediaUrls.length],
          i,
          isPublished ? 1 : 0,
          publishedAt,
          publishedAt,
          createdAt,
          createdAt,
        );

        if (!isPublished) {
          queueStmt.run(
            'PENDING',
            title,
            String(creatorId),
            result.lastInsertRowid,
            createdAt,
            createdAt,
          );
        }
      }
    });
  }
}

runMigrations();
runSeeds()
  .then(() => {
    // eslint-disable-next-line no-console
    console.log('Migrations and seeds completed');
    process.exit(0);
  })
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error('Migration/seed error', err);
    process.exit(1);
  });

