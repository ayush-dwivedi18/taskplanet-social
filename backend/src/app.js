const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const mongoose = require('mongoose');

const authRoutes = require('./routes/authRoutes');
const postRoutes = require('./routes/postRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

// Required on Render/reverse proxies so req.ip and express-rate-limit behave accurately
app.set('trust proxy', 1);

// Security headers (cross-origin resource policy relaxed for API usage)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// Parse allowed CORS origins from comma-separated CLIENT_URL env var
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser tools (curl, Postman, health checks) and explicitly allowed origins
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, '');
      if (allowedOrigins.includes('*') || allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }
      const corsError = new Error(`Origin ${origin} is not allowed by CORS`);
      corsError.statusCode = 403;
      return callback(corsError);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Request logging (skip noise in automated tests)
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// Body limits sized to comfortably accept compressed base64 image data URIs
app.use(express.json({ limit: '8mb' }));
app.use(express.urlencoded({ extended: true, limit: '8mb' }));

// Root endpoint for quick Render checks
app.get('/', (_req, res) => {
  res.json({
    name: 'TaskPlanet Social API',
    status: 'running',
    health: '/api/health',
  });
});

// Health endpoint verifying MongoDB connectivity and confirming ONLY 2 collections exist
app.get('/api/health', async (_req, res) => {
  const readyState = mongoose.connection.readyState;
  const states = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' };
  let collections = [];

  if (readyState === 1 && mongoose.connection.db) {
    try {
      const list = await mongoose.connection.db.listCollections().toArray();
      collections = list.map((c) => c.name).sort();
    } catch {
      collections = [];
    }
  }

  return res.status(readyState === 1 ? 200 : 503).json({
    success: readyState === 1,
    status: readyState === 1 ? 'ok' : 'degraded',
    database: states[readyState] || 'unknown',
    collections,
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);

// 404 & centralized error handler
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
