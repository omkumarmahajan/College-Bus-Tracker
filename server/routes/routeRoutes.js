const express = require('express');
const router = express.Router();
const {
  getAllRoutes,
  getRouteById,
  createRoute,
  updateRoute,
  deleteRoute
} = require('../controllers/routeController');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');

router.get('/', getAllRoutes);
router.get('/:id', getRouteById);
router.post('/', requireAuth, requireRole('admin'), createRoute);
router.put('/:id', requireAuth, requireRole('admin'), updateRoute);
router.delete('/:id', requireAuth, requireRole('admin'), deleteRoute);

module.exports = router;
