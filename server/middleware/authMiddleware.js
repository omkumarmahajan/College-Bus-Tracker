const jwt = require('jsonwebtoken');
const { User } = require('../models');

const JWT_SECRET = process.env.JWT_SECRET || 'college_bus_tracker_secret_jwt_key_987654321';

// Verify token
const requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Access denied. No token provided.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: 'User belonging to this token no longer exists.' });
    }

    req.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      assignedBusId: user.assignedBusId,
      assignedStopId: user.assignedStopId
    };

    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired authentication token.', error: error.message });
  }
};

// Role-based authorization
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'User not authenticated.' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Forbidden: This action requires one of the following roles: [${roles.join(', ')}]`,
        currentRole: req.user.role
      });
    }
    next();
  };
};

module.exports = { requireAuth, requireRole, JWT_SECRET };
