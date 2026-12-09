require('dotenv').config();
const app = require('./src/app');
const connectDatabase = require('./src/config/database');
const mongoose = require('mongoose');

async function startServer() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be set to a unique secret of at least 32 characters.');
  }

  await connectDatabase();
  const port = Number(process.env.PORT) || 5000;
  const server = app.listen(port, () => {
    console.log(`Eldera API listening on http://127.0.0.1:${port}`);
  });

  const shutdown = () => {
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch(error => {
  console.error('API startup failed:', error.message);
  process.exitCode = 1;
});
