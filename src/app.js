const cors = require('cors');
const cookieParser = require('cookie-parser');
const express = require('express');
const helmet = require('helmet');
const mongoose = require('mongoose');
const authRoutes = require('./routes/auth');
const alertRoutes = require('./routes/alerts');
const bootstrapRoutes = require('./routes/bootstrap');
const profileRoutes = require('./routes/profile');
const readingRoutes = require('./routes/readings');
const reminderRoutes = require('./routes/reminders');

const app = express();
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://127.0.0.1:5173,http://localhost:5174,https://elderafrontend.vercel.app/')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    const vercelPreview = /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin || '');
    if (!origin || allowedOrigins.includes(origin) || vercelPreview) return callback(null, true);
    return callback(new Error('This origin is not allowed by the API CORS policy.'));
  },
  credentials: true
}));
app.use(express.json({ limit: '20kb' }));
app.use(cookieParser());

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});
app.use('/api/auth', authRoutes);
app.use('/api/bootstrap', bootstrapRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/readings', readingRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/reminders', reminderRoutes);

app.use((req, res) => res.status(404).json({ error: 'API route not found.' }));
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  const status = error.statusCode || (error.name === 'ValidationError' ? 400 : 500);
  if (status >= 500) console.error('API request failed:', error.message);
  return res.status(status).json({
    error: status >= 500 ? 'An unexpected server error occurred.' : error.message
  });
});

module.exports = app;
