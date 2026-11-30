const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema({
  _id: {
    type: String,
    default: () => new mongoose.Types.ObjectId().toString()
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  message: {
    type: String,
    required: true
  },
  priority: {
    type: String,
    enum: ['normal', 'important', 'urgent'],
    default: 'normal'
  },
  targetRole: {
    type: String,
    enum: ['all', 'student', 'driver'],
    default: 'all'
  },
  createdBy: {
    type: String,
    default: 'Campus Transport Authority'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Announcement', announcementSchema);
