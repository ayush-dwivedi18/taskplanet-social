require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/db');

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error(
        'JWT_SECRET is not set. Copy backend/.env.example to backend/.env and define a strong JWT_SECRET.'
      );
    }

    await connectDB(process.env.MONGODB_URI);

    const server = app.listen(PORT, () => {
      console.log(`[API] TaskPlanet Social server listening on http://localhost:${PORT}`);
    });

    // Graceful shutdown on SIGINT / SIGTERM (important for Render redeploys)
    const shutdown = (signal) => {
      console.log(`[API] Received ${signal}. Shutting down gracefully...`);
      server.close(() => {
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    console.error('[FATAL] Failed to start server:', err.message);
    process.exit(1);
  }
}

startServer();
