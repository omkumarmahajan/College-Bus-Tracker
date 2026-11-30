const express = require('express');
const router = express.Router();
const {
  getAllBuses,
  getBusById,
  createBus,
  updateBus,
  deleteBus,
  startTrip,
  advanceStop,
  reportDelay,
  endTrip,
  updateOccupancy
} = require('../controllers/busController');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');

// Public or student readable
router.get('/', getAllBuses);
router.get('/:id', getBusById);

// Admin operations
router.post('/', requireAuth, requireRole('admin'), createBus);
router.put('/:id', requireAuth, requireRole('admin'), updateBus);
router.delete('/:id', requireAuth, requireRole('admin'), deleteBus);

// Driver operations
router.post('/:id/start-trip', requireAuth, requireRole('driver', 'admin'), startTrip);
router.post('/:id/advance-stop', requireAuth, requireRole('driver', 'admin'), advanceStop);
router.post('/:id/report-delay', requireAuth, requireRole('driver', 'admin'), reportDelay);
router.post('/:id/end-trip', requireAuth, requireRole('driver', 'admin'), endTrip);
router.put('/:id/occupancy', requireAuth, requireRole('driver', 'admin'), updateOccupancy);

module.exports = router;
