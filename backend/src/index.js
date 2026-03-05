require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 3011;

// ── SECURITY ───────────────────────────────────────────────
app.use(helmet());
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

// CORS
const origins = (process.env.CORS_ORIGIN || 'http://localhost:3000').split(',');
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || origins.includes(origin)) cb(null, true);
    else cb(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));

// Rate limiting
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, message: { error: 'Too many attempts. Try again in 15 minutes.' } });
const apiLimiter = rateLimit({ windowMs: 60 * 1000, max: 100, message: { error: 'Too many requests.' } });

app.use('/api/auth', authLimiter);
app.use('/api/admin/auth', authLimiter);
app.use('/api', apiLimiter);

// ── LOGGING ────────────────────────────────────────────────
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    console.log(`${req.method} ${req.path} ${res.statusCode} ${Date.now() - start}ms`);
  });
  next();
});

// ── ROUTES ─────────────────────────────────────────────────
const authRoutes = require('./routes/auth');
const contentRoutes = require('./routes/content');
const creatorRoutes = require('./routes/creators');
const adminRoutes = require('./routes/admin');

app.get('/healthz', (req, res) => res.json({ status: 'ok', ts: new Date().toISOString() }));
app.get('/', (req, res) => res.json({ name: 'PLXYGROUND API', version: '1.0.0', status: 'running' }));

app.use('/api/auth', authRoutes);
app.use('/api/business/auth', authRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/creators', creatorRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/opportunities', require('./routes/admin').opportunities || ((req, res) => res.json({ data: [] })));

// ── ERROR HANDLER ──────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`\n🚀 PLXYGROUND API running at http://localhost:${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/healthz\n`);
});

module.exports = app;
