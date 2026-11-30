const express = require('express');
const router = express.Router();
const {
  getAllAnnouncements,
  createAnnouncement,
  deleteAnnouncement
} = require('../controllers/announcementController');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');

router.get('/', getAllAnnouncements);
router.post('/', requireAuth, requireRole('admin'), createAnnouncement);
router.delete('/:id', requireAuth, requireRole('admin'), deleteAnnouncement);

module.exports = router;
