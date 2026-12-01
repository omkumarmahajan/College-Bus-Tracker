const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI || 'mongodb+srv://omkumarmahajan_db_user:ZCXlJeHnQKAXu7pW@cluster0.unzsrml.mongodb.net/college_bus_tracker?retryWrites=true&w=majority';
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'college_bus_tracker_secret_jwt_key_987654321';
}

// Serverless MongoDB connection cache (handles concurrent cold-start requests safely)
let connectionPromise = null;
let seeded = false;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1 && seeded) return;

  if (!connectionPromise) {
    connectionPromise = mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 8000,
    }).then(async (conn) => {
      console.log(`✅ MongoDB Atlas Connected: ${conn.connection.host}`);
      if (!seeded) {
        const { seedDatabase } = require('../server/config/seed');
        await seedDatabase();
        seeded = true;
      }
      return conn;
    }).catch((err) => {
      connectionPromise = null;
      throw err;
    });
  }

  return connectionPromise;
};

const app = express();
app.use(cors());
app.use(express.json());

// Auto-connect to DB on each serverless invocation
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('❌ MongoDB Atlas Connection Error:', err.message);
    res.status(500).json({
      message: 'Database connection failed. Please check MONGO_URI and MongoDB Atlas Network Access (allow 0.0.0.0/0).',
      error: err.message
    });
  }
});

// Mock IO instance for socket calls in controllers so serverless routes don't crash
const mockIo = {
  emit: () => {},
  to: () => mockIo,
  in: () => mockIo
};
app.set('io', mockIo);

// Route handlers from server
app.use('/api/auth', require('../server/routes/authRoutes'));
app.use('/api/buses', require('../server/routes/busRoutes'));
app.use('/api/routes', require('../server/routes/routeRoutes'));
app.use('/api/stops', require('../server/routes/stopRoutes'));
app.use('/api/schedules', require('../server/routes/scheduleRoutes'));
app.use('/api/announcements', require('../server/routes/announcementRoutes'));
app.use('/api/stats', require('../server/routes/statsRoutes'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    appName: 'College Bus Tracker API (Vercel Serverless)',
    version: '1.0.0',
    time: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
  });
});

module.exports = app;
