const { Route, Stop } = require('../models');

// Get all routes
const getAllRoutes = async (req, res) => {
  try {
    const routes = await Route.find();
    res.json(routes);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch routes.', error: error.message });
  }
};

// Get single route by ID
const getRouteById = async (req, res) => {
  try {
    const route = await Route.findById(req.params.id);
    if (!route) {
      return res.status(404).json({ message: 'Route not found.' });
    }
    res.json(route);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch route.', error: error.message });
  }
};

// Create route (Admin)
const createRoute = async (req, res) => {
  try {
    const { routeName, description, stops, totalDistanceKm, color } = req.body;

    if (!routeName || !stops || stops.length === 0) {
      return res.status(400).json({ message: 'Route name and at least one stop are required.' });
    }

    const sequencedStops = stops.map((s, index) => ({
      stopId: s.stopId || `stp-${Date.now()}-${index}`,
      name: s.name,
      sequence: index + 1,
      estimatedTimeFromPrevious: Number(s.estimatedTimeFromPrevious) || 10
    }));

    const newRoute = await Route.create({
      routeName,
      description: description || '',
      stops: sequencedStops,
      totalDistanceKm: Number(totalDistanceKm) || 15,
      color: color || '#4f46e5'
    });

    res.status(201).json({ message: 'Route created successfully!', route: newRoute });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create route.', error: error.message });
  }
};

// Update route (Admin)
const updateRoute = async (req, res) => {
  try {
    const { routeName, description, stops, totalDistanceKm, color } = req.body;
    const route = await Route.findById(req.params.id);
    if (!route) {
      return res.status(404).json({ message: 'Route not found.' });
    }

    let sequencedStops = route.stops;
    if (stops && Array.isArray(stops)) {
      sequencedStops = stops.map((s, index) => ({
        stopId: s.stopId || `stp-${Date.now()}-${index}`,
        name: s.name,
        sequence: index + 1,
        estimatedTimeFromPrevious: Number(s.estimatedTimeFromPrevious) || 10
      }));
    }

    const updated = await Route.findByIdAndUpdate(req.params.id, {
      ...(routeName && { routeName }),
      ...(description !== undefined && { description }),
      stops: sequencedStops,
      ...(totalDistanceKm && { totalDistanceKm: Number(totalDistanceKm) }),
      ...(color && { color })
    });

    res.json({ message: 'Route updated successfully!', route: updated });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update route.', error: error.message });
  }
};

// Delete route (Admin)
const deleteRoute = async (req, res) => {
  try {
    const deleted = await Route.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Route not found.' });
    res.json({ message: 'Route deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete route.', error: error.message });
  }
};

module.exports = {
  getAllRoutes,
  getRouteById,
  createRoute,
  updateRoute,
  deleteRoute
};
