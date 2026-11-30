const express = require('express');
const router = express.Router();
const { getAdminStats, resetDatabase } = require('../controllers/statsController');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');

router.get('/', requireAuth, requireRole('admin'), getAdminStats);
router.post('/reset-demo', resetDatabase); // open for easy demo resets

module.exports = router;
