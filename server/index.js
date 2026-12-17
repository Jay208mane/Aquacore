import dns from 'node:dns';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import multer from 'multer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '.env') });

// Fix querySrv ECONNREFUSED on Windows / office Wi-Fi DNS
dns.setServers(['8.8.8.8', '1.1.1.1']);

import { UPLOADS_DIR } from './middleware/uploadMiddleware.js';
import adminRoutes from './routes/adminRoutes.js';
import purifierRoutes from './routes/purifierRoutes.js';
import amsPlanRoutes from './routes/amsPlanRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import teamRoutes from './routes/teamRoutes.js';
import feedbackRoutes from './routes/feedbackRoutes.js';

const app = express();
const PORT = Number(process.env.PORT || 5000);
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/aquacore';

// Global middleware
app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  })
);
app.use(express.json());

// Serve admin-uploaded product images statically at /uploads/...
app.use('/uploads', express.static(UPLOADS_DIR));

// Health check endpoint
app.get('/api/health', (_req, res) => {
  const readyStates = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  res.json({
    status: 'ok',
    service: 'aquacore-ams-api',
    database: readyStates[mongoose.connection.readyState] || 'unknown',
    timestamp: new Date().toISOString(),
  });
});

// Middleware that returns a fast 503 JSON error if MongoDB is disconnected
function requireDatabase(_req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      error: 'MongoDB is not connected. Start MongoDB and check MONGO_URI in server/.env.',
    });
  }
  return next();
}

// Domain API routes
app.use('/api/admin', adminRoutes);
app.use('/api/purifiers', requireDatabase, purifierRoutes);
app.use('/api/ams-plans', requireDatabase, amsPlanRoutes);
app.use('/api/bookings', requireDatabase, bookingRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/teams', requireDatabase, teamRoutes);
app.use('/api/feedback', requireDatabase, feedbackRoutes);
app.use('/api/settings', requireDatabase, settingsRoutes);

// 404 fallback for unknown API endpoints
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

// Centralized JSON error handler (including Multer and Mongoose errors)
app.use((err, _req, res, _next) => {
  console.error('[api-error]', err);

  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: `Upload error: ${err.message}` });
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: messages.join(' ') });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid record identifier.' });
  }

  if (err.code === 11000) {
    return res.status(409).json({ error: 'A duplicate record already exists.' });
  }

  return res.status(err.statusCode || 500).json({
    error: err.message || 'Internal server error.',
  });
});

async function startServer() {
  const server = app.listen(PORT, () => {
    console.log(`[server] AquaCore API running on http://localhost:${PORT}`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `[server] Port ${PORT} is already in use. Free port ${PORT} or set a different PORT in server/.env.`
      );
      process.exit(1);
    }
    throw err;
  });

  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    console.log(`[db] Connected to MongoDB at ${MONGO_URI}`);
  } catch (error) {
    console.error(`[db] MongoDB connection failed: ${error.message}`);
    console.warn('[db] API is listening, but database routes require an active MongoDB instance.');
  }
}

startServer();
