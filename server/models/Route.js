const mongoose = require('mongoose');

const routeStopSchema = new mongoose.Schema({
  stopId: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  sequence: {
    type: Number,
    required: true
  },
  estimatedTimeFromPrevious: {
    type: Number,
    default: 10
  }
}, { _id: false });

const routeSchema = new mongoose.Schema({
  _id: {
    type: String,
    default: () => new mongoose.Types.ObjectId().toString()
  },
  routeName: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  stops: [routeStopSchema],
  totalDistanceKm: {
    type: Number,
    default: 15
  },
  color: {
    type: String,
    default: '#6366f1' // indigo
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Route', routeSchema);
