const dotenv = require('dotenv');

dotenv.config();

const requiredEnv = (key) => {
  if (!process.env[key]) {
    throw new Error(`Missing required env var ${key}`);
  }
  return process.env[key];
};

const PORT = parseInt(process.env.PORT || '3011', 10);

module.exports = {
  PORT,
  DB_PROVIDER: process.env.DB_PROVIDER || 'sqlite',
  DATABASE_URL: process.env.DATABASE_URL || 'plxyground.db',
  JWT_SECRET: requiredEnv('JWT_SECRET'),
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  CORS_ORIGIN: (process.env.CORS_ORIGIN || '').split(',').filter(Boolean),
  LOCAL_STUB_EMAIL: process.env.LOCAL_STUB_EMAIL === 'true',
  MOCK_ANALYTICS: process.env.MOCK_ANALYTICS === 'true',
};

