require('dotenv').config();

const app = require('./app');
const { connectDatabase, disconnectDatabase } = require('./config/database');

const PORT = Number(process.env.PORT) || 5000;
let server;

async function startServer() {
  try {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.trim().length < 16) {
      throw new Error('JWT_SECRET must be set in .env and be at least 16 characters long.');
    }

    await connectDatabase();

    server = app.listen(PORT, () => {
      console.log(`CloudDesk API running on http://localhost:${PORT} (${process.env.NODE_ENV || 'development'})`);
    });
  } catch (err) {
    console.error('Failed to start CloudDesk server:', err.message);
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  } else {
    await disconnectDatabase();
    process.exit(0);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Promise Rejection:', err);
  shutdown('unhandledRejection');
});

startServer();
