const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const { DATABASE_URL } = require('./config');

const dbPath = path.isAbsolute(DATABASE_URL)
  ? DATABASE_URL
  : path.join(__dirname, '..', DATABASE_URL);

fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new Database(dbPath);

db.pragma('journal_mode = WAL');

module.exports = db;

