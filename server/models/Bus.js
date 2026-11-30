const mongoose = require('mongoose');

const busSchema = new mongoose.Schema({
  _id: {
    type: String,
    default: () => new mongoose.Types.ObjectId().toString()
  },
  busNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  registrationNumber: {
    type: String,
    required: true,
    trim: true
  },
  capacity: {
    type: Number,
    required: true,
    default: 40
  },
  currentOccupancy: {
    type: Number,
    default: 0
  },
  driverId: {
    type: String,
    default: ''
  },
  driverName: {
    type: String,
    default: ''
  },
  driverPhone: {
    type: String,
    default: ''
  },
  routeId: {
    type: String,
    default: ''
  },
  routeName: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['Not Started', 'Running', 'Delayed', 'Completed', 'Maintenance'],
    default: 'Not Started'
  },
  currentStopId: {
    type: String,
    default: ''
  },
  currentStopName: {
    type: String,
    default: ''
  },
  nextStopId: {
    type: String,
    default: ''
  },
  nextStopName: {
    type: String,
    default: ''
  },
  estimatedArrivalMinutes: {
    type: Number,
    default: 0
  },
  delayMinutes: {
    type: Number,
    default: 0
  },
  delayReason: {
    type: String,
    default: ''
  },
  tripStartedAt: {
    type: Date,
    default: null
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Bus', busSchema);
