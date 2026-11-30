const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  _id: {
    type: String,
    default: () => new mongoose.Types.ObjectId().toString()
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['student', 'driver', 'admin'],
    default: 'student'
  },
  phone: {
    type: String,
    default: ''
  },
  assignedBusId: {
    type: String,
    default: ''
  },
  assignedStopId: {
    type: String,
    default: ''
  },
  rollNumber: {
    type: String,
    default: ''
  },
  department: {
    type: String,
    default: ''
  },
  licenseNumber: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('User', userSchema);
