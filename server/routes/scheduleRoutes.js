const express = require('express');
const router = express.Router();
const {
  getAllSchedules,
  createSchedule,
  updateSchedule,
  deleteSchedule
} = require('../controllers/scheduleController');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');

router.get('/', getAllSchedules);
router.post('/', requireAuth, requireRole('admin'), createSchedule);
router.put('/:id', requireAuth, requireRole('admin'), updateSchedule);
router.delete('/:id', requireAuth, requireRole('admin'), deleteSchedule);

module.exports = router;
