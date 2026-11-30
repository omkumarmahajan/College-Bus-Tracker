const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema({
  _id: {
    type: String,
    default: () => new mongoose.Types.ObjectId().toString()
  },
  busId: {
    type: String,
    required: true
  },
  busNumber: {
    type: String,
    required: true
  },
  routeId: {
    type: String,
    required: true
  },
  routeName: {
    type: String,
    required: true
  },
  departureTime: {
    type: String, // e.g. "07:30 AM"
    required: true
  },
  arrivalTime: {
    type: String, // e.g. "08:15 AM"
    required: true
  },
  type: {
    type: String,
    enum: ['morning', 'evening', 'special'],
    default: 'morning'
  },
  days: {
    type: [String],
    default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Schedule', scheduleSchema);
