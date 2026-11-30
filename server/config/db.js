const mongoose = require('mongoose');
const { seedDatabase } = require('./seed');

let isConnected = false;

const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error('❌ MONGO_URI is missing in server/.env! Please provide your MongoDB Atlas connection string.');
    return false;
  }

  try {
    const conn = await mongoose.connect(uri);
    isConnected = true;
    console.log(`✅ MongoDB Atlas Connected Successfully: ${conn.connection.host}/${conn.connection.name}`);
    // Auto-seed initial transit data if collections are empty
    await seedDatabase(false);
    return true;
  } catch (error) {
    console.error(`❌ MongoDB Atlas Connection Failed: ${error.message}`);
    isConnected = false;
    return false;
  }
};

const getDBStatus = () => ({
  isConnected,
  driver: 'MongoDB Atlas / Mongoose',
  host: mongoose.connection?.host || 'Disconnected',
  databaseName: mongoose.connection?.name || ''
});

module.exports = { connectDB, getDBStatus };
