const { Stop } = require('../models');

// Get all stops
const getAllStops = async (req, res) => {
  try {
    const stops = await Stop.find();
    res.json(stops);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch stops.', error: error.message });
  }
};

// Create stop
const createStop = async (req, res) => {
  try {
    const { name, landmark, estimatedTimeFromPrevious } = req.body;
    if (!name) {
      return res.status(400).json({ message: 'Stop name is required.' });
    }

    const newStop = await Stop.create({
      name,
      landmark: landmark || '',
      estimatedTimeFromPrevious: Number(estimatedTimeFromPrevious) || 10
    });

    res.status(201).json({ message: 'Stop created successfully!', stop: newStop });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create stop.', error: error.message });
  }
};

// Update stop
const updateStop = async (req, res) => {
  try {
    const { name, landmark, estimatedTimeFromPrevious } = req.body;
    const updated = await Stop.findByIdAndUpdate(req.params.id, {
      ...(name && { name }),
      ...(landmark !== undefined && { landmark }),
      ...(estimatedTimeFromPrevious !== undefined && { estimatedTimeFromPrevious: Number(estimatedTimeFromPrevious) })
    });
    if (!updated) return res.status(404).json({ message: 'Stop not found.' });
    res.json({ message: 'Stop updated.', stop: updated });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update stop.', error: error.message });
  }
};

// Delete stop
const deleteStop = async (req, res) => {
  try {
    const deleted = await Stop.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Stop not found.' });
    res.json({ message: 'Stop deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete stop.', error: error.message });
  }
};

module.exports = {
  getAllStops,
  createStop,
  updateStop,
  deleteStop
};
