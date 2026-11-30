const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const { connectDB, getDBStatus } = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const busRoutes = require('./routes/busRoutes');
const routeRoutes = require('./routes/routeRoutes');
const stopRoutes = require('./routes/stopRoutes');
const scheduleRoutes = require('./routes/scheduleRoutes');
const announcementRoutes = require('./routes/announcementRoutes');
const statsRoutes = require('./routes/statsRoutes');

const app = express();
const server = http.createServer(app);

// Socket.IO configuration with CORS
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// Attach io instance to express app for use in controllers
app.set('io', io);

// Middleware
app.use(cors());
app.use(express.json());

// Request logging in dev
app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  next();
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/buses', busRoutes);
app.use('/api/routes', routeRoutes);
app.use('/api/stops', stopRoutes);
app.use('/api/schedules', scheduleRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/stats', statsRoutes);

// Health check and system info endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    appName: 'College Bus Tracker Backend',
    version: '1.0.0',
    time: new Date().toISOString(),
    database: getDBStatus()
  });
});

// Socket.IO Events
io.on('connection', (socket) => {
  console.log(`🔌 Client connected to Socket.IO: ${socket.id}`);

  // Client joins tracking for a specific bus
  socket.on('join_bus_room', (busId) => {
    socket.join(`bus_${busId}`);
    console.log(`📡 Socket ${socket.id} joined room bus_${busId}`);
  });

  // Client leaves bus room
  socket.on('leave_bus_room', (busId) => {
    socket.leave(`bus_${busId}`);
  });

  // Global driver status push
  socket.on('driver_bus_update', (busData) => {
    io.emit('bus_updated', busData);
  });

  socket.on('disconnect', () => {
    console.log(`❌ Client disconnected: ${socket.id}`);
  });
});

// Start Server
const PORT = process.env.PORT || 5000;

const start = async () => {
  // Connect to MongoDB Atlas
  await connectDB();

  server.listen(PORT, () => {
    console.log(`=================================================`);
    console.log(`🚌 College Bus Tracker Server running on port ${PORT}`);
    console.log(`📡 Real-Time Transit Engine Active`);
    console.log(`🚀 REST APIs available at http://localhost:${PORT}/api/`);
    console.log(`=================================================`);
  });
};

start();

module.exports = { app, server, io };
