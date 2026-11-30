const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Bus } = require('../models');
const { JWT_SECRET } = require('../middleware/authMiddleware');

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role, email: user.email },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// Register (for Students)
const register = async (req, res) => {
  try {
    const { name, email, password, phone, rollNumber, department, assignedBusId, assignedStopId } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: 'A user with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: 'student',
      phone: phone || '',
      rollNumber: rollNumber || '',
      department: department || '',
      assignedBusId: assignedBusId || 'bus-1',
      assignedStopId: assignedStopId || ''
    });

    const token = generateToken(newUser);

    res.status(201).json({
      message: 'Student registered successfully!',
      token,
      user: {
        _id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        phone: newUser.phone,
        rollNumber: newUser.rollNumber,
        department: newUser.department,
        assignedBusId: newUser.assignedBusId,
        assignedStopId: newUser.assignedStopId
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to register student.', error: error.message });
  }
};

// Login (Students, Drivers, Admin)
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide both email and password.' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials. User not found.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid password. Please try again.' });
    }

    const token = generateToken(user);

    // If driver, attach their assigned bus info
    let assignedBus = null;
    if (user.role === 'driver' && user.assignedBusId) {
      assignedBus = await Bus.findById(user.assignedBusId);
    } else if (user.role === 'student' && user.assignedBusId) {
      assignedBus = await Bus.findById(user.assignedBusId);
    }

    res.json({
      message: 'Logged in successfully!',
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        licenseNumber: user.licenseNumber,
        rollNumber: user.rollNumber,
        department: user.department,
        assignedBusId: user.assignedBusId,
        assignedStopId: user.assignedStopId,
        assignedBus
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Login failed due to a server error.', error: error.message });
  }
};

// Get current user profile
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    let assignedBus = null;
    if (user.assignedBusId) {
      assignedBus = await Bus.findById(user.assignedBusId);
    }

    res.json({
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        licenseNumber: user.licenseNumber,
        rollNumber: user.rollNumber,
        department: user.department,
        assignedBusId: user.assignedBusId,
        assignedStopId: user.assignedStopId,
        assignedBus
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch user profile.', error: error.message });
  }
};

// Update profile / preferences
const updateProfile = async (req, res) => {
  try {
    const { name, phone, assignedBusId, assignedStopId, department } = req.body;
    const updated = await User.findByIdAndUpdate(
      req.user._id,
      {
        ...(name && { name }),
        ...(phone !== undefined && { phone }),
        ...(assignedBusId && { assignedBusId }),
        ...(assignedStopId !== undefined && { assignedStopId }),
        ...(department && { department })
      }
    );

    res.json({ message: 'Profile updated successfully!', user: updated });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update profile.', error: error.message });
  }
};

// Get all users (Admin only)
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find();
    // Return sanitized users
    const sanitized = users.map(u => ({
      _id: u._id,
      name: u.name,
      email: u.email,
      role: u.role,
      phone: u.phone,
      licenseNumber: u.licenseNumber,
      rollNumber: u.rollNumber,
      department: u.department,
      assignedBusId: u.assignedBusId,
      createdAt: u.createdAt
    }));
    res.json(sanitized);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch users.', error: error.message });
  }
};

// Create driver or student (Admin only)
const createUserByAdmin = async (req, res) => {
  try {
    const { name, email, password, role, phone, licenseNumber, assignedBusId } = req.body;
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'Name, email, password, and role are required.' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ message: 'User with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role,
      phone: phone || '',
      licenseNumber: licenseNumber || '',
      assignedBusId: assignedBusId || ''
    });

    res.status(201).json({ message: `${role} account created successfully!`, user: newUser });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create user.', error: error.message });
  }
};

// Delete user (Admin only)
const deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete user.', error: error.message });
  }
};

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  getAllUsers,
  createUserByAdmin,
  deleteUser
};
