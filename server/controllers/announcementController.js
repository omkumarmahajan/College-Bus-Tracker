const { Announcement } = require('../models');

// Get announcements
const getAllAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.find();
    // Sort descending by createdAt
    const sorted = [...announcements].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(sorted);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch announcements.', error: error.message });
  }
};

// Create announcement (Admin)
const createAnnouncement = async (req, res) => {
  try {
    const { title, message, priority, targetRole } = req.body;
    if (!title || !message) {
      return res.status(400).json({ message: 'Title and message are required.' });
    }

    const newAnnouncement = await Announcement.create({
      title,
      message,
      priority: priority || 'normal',
      targetRole: targetRole || 'all',
      createdBy: req.user ? req.user.name : 'Transport Office'
    });

    const io = req.app.get('io');
    if (io) {
      io.emit('new_announcement', newAnnouncement);
    }

    res.status(201).json({ message: 'Announcement published successfully!', announcement: newAnnouncement });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create announcement.', error: error.message });
  }
};

// Delete announcement (Admin)
const deleteAnnouncement = async (req, res) => {
  try {
    const deleted = await Announcement.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Announcement not found.' });

    const io = req.app.get('io');
    if (io) {
      io.emit('announcement_deleted', { _id: req.params.id });
    }

    res.json({ message: 'Announcement deleted.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete announcement.', error: error.message });
  }
};

module.exports = {
  getAllAnnouncements,
  createAnnouncement,
  deleteAnnouncement
};
