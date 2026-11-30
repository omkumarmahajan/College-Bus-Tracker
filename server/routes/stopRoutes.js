const express = require('express');
const router = express.Router();
const {
  getAllStops,
  createStop,
  updateStop,
  deleteStop
} = require('../controllers/stopController');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');

router.get('/', getAllStops);
router.post('/', requireAuth, requireRole('admin'), createStop);
router.put('/:id', requireAuth, requireRole('admin'), updateStop);
router.delete('/:id', requireAuth, requireRole('admin'), deleteStop);

module.exports = router;
