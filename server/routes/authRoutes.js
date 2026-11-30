const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getMe,
  updateProfile,
  getAllUsers,
  createUserByAdmin,
  deleteUser
} = require('../controllers/authController');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');

router.post('/register', register);
router.post('/login', login);
router.get('/me', requireAuth, getMe);
router.put('/profile', requireAuth, updateProfile);

// Admin user management
router.get('/users', requireAuth, requireRole('admin'), getAllUsers);
router.post('/users', requireAuth, requireRole('admin'), createUserByAdmin);
router.delete('/users/:id', requireAuth, requireRole('admin'), deleteUser);

module.exports = router;
