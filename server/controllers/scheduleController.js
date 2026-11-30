const { Schedule, Bus, Route } = require('../models');

// Get all schedules
const getAllSchedules = async (req, res) => {
  try {
    const schedules = await Schedule.find();
    res.json(schedules);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch schedules.', error: error.message });
  }
};

// Create schedule (Admin)
const createSchedule = async (req, res) => {
  try {
    const { busId, departureTime, arrivalTime, type, days } = req.body;
    if (!busId || !departureTime || !arrivalTime) {
      return res.status(400).json({ message: 'Bus ID, departure time, and arrival time are required.' });
    }

    const bus = await Bus.findById(busId);
    if (!bus) return res.status(404).json({ message: 'Bus not found.' });

    const newSchedule = await Schedule.create({
      busId,
      busNumber: bus.busNumber,
      routeId: bus.routeId,
      routeName: bus.routeName,
      departureTime,
      arrivalTime,
      type: type || 'morning',
      days: days || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      isActive: true
    });

    res.status(201).json({ message: 'Schedule created successfully!', schedule: newSchedule });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create schedule.', error: error.message });
  }
};

// Update schedule
const updateSchedule = async (req, res) => {
  try {
    const { departureTime, arrivalTime, type, days, isActive } = req.body;
    const updated = await Schedule.findByIdAndUpdate(req.params.id, {
      ...(departureTime && { departureTime }),
      ...(arrivalTime && { arrivalTime }),
      ...(type && { type }),
      ...(days && { days }),
      ...(isActive !== undefined && { isActive })
    });
    if (!updated) return res.status(404).json({ message: 'Schedule not found.' });
    res.json({ message: 'Schedule updated.', schedule: updated });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update schedule.', error: error.message });
  }
};

// Delete schedule
const deleteSchedule = async (req, res) => {
  try {
    const deleted = await Schedule.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Schedule not found.' });
    res.json({ message: 'Schedule deleted.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete schedule.', error: error.message });
  }
};

module.exports = {
  getAllSchedules,
  createSchedule,
  updateSchedule,
  deleteSchedule
};
