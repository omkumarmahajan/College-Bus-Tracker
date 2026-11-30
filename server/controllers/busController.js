const { Bus, Route, User, Stop } = require('../models');

// Helper to broadcast socket events
const broadcastBusUpdate = (req, eventName, data) => {
  const io = req.app.get('io');
  if (io) {
    io.emit(eventName, data);
    io.emit('bus_updated', data);
  }
};

// Get all buses
const getAllBuses = async (req, res) => {
  try {
    const buses = await Bus.find();
    res.json(buses);
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve buses.', error: error.message });
  }
};

// Get single bus with detailed route & stop sequence
const getBusById = async (req, res) => {
  try {
    const bus = await Bus.findById(req.params.id);
    if (!bus) {
      return res.status(404).json({ message: 'Bus not found.' });
    }

    let route = null;
    if (bus.routeId) {
      route = await Route.findById(bus.routeId);
    }

    res.json({
      ...bus,
      route
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch bus details.', error: error.message });
  }
};

// Create bus (Admin)
const createBus = async (req, res) => {
  try {
    const { busNumber, registrationNumber, capacity, driverId, routeId } = req.body;

    if (!busNumber || !registrationNumber) {
      return res.status(400).json({ message: 'Bus number and registration number are required.' });
    }

    let driverName = 'Unassigned';
    let driverPhone = '';
    if (driverId) {
      const driver = await User.findById(driverId);
      if (driver) {
        driverName = driver.name;
        driverPhone = driver.phone;
      }
    }

    let routeName = '';
    let currentStopId = '';
    let currentStopName = '';
    let nextStopId = '';
    let nextStopName = '';

    if (routeId) {
      const route = await Route.findById(routeId);
      if (route && route.stops && route.stops.length > 0) {
        routeName = route.routeName;
        currentStopId = route.stops[0].stopId;
        currentStopName = route.stops[0].name;
        if (route.stops.length > 1) {
          nextStopId = route.stops[1].stopId;
          nextStopName = route.stops[1].name;
        }
      }
    }

    const newBus = await Bus.create({
      busNumber,
      registrationNumber,
      capacity: Number(capacity) || 40,
      currentOccupancy: 0,
      driverId: driverId || '',
      driverName,
      driverPhone,
      routeId: routeId || '',
      routeName,
      status: 'Not Started',
      currentStopId,
      currentStopName,
      nextStopId,
      nextStopName,
      estimatedArrivalMinutes: 0,
      delayMinutes: 0,
      delayReason: ''
    });

    // If driver was selected, update driver's assignedBusId
    if (driverId) {
      await User.findByIdAndUpdate(driverId, { assignedBusId: newBus._id });
    }

    broadcastBusUpdate(req, 'bus_created', newBus);
    res.status(201).json({ message: 'Bus added successfully!', bus: newBus });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create bus.', error: error.message });
  }
};

// Update bus details (Admin)
const updateBus = async (req, res) => {
  try {
    const { busNumber, registrationNumber, capacity, driverId, routeId, status } = req.body;
    const bus = await Bus.findById(req.params.id);
    if (!bus) {
      return res.status(404).json({ message: 'Bus not found.' });
    }

    let driverName = bus.driverName;
    let driverPhone = bus.driverPhone;
    if (driverId !== undefined) {
      if (driverId) {
        const driver = await User.findById(driverId);
        if (driver) {
          driverName = driver.name;
          driverPhone = driver.phone;
          await User.findByIdAndUpdate(driverId, { assignedBusId: bus._id });
        }
      } else {
        driverName = 'Unassigned';
        driverPhone = '';
      }
    }

    let routeName = bus.routeName;
    if (routeId !== undefined && routeId !== bus.routeId) {
      const route = await Route.findById(routeId);
      if (route) routeName = route.routeName;
    }

    const updated = await Bus.findByIdAndUpdate(req.params.id, {
      ...(busNumber && { busNumber }),
      ...(registrationNumber && { registrationNumber }),
      ...(capacity && { capacity: Number(capacity) }),
      ...(driverId !== undefined && { driverId, driverName, driverPhone }),
      ...(routeId !== undefined && { routeId, routeName }),
      ...(status && { status })
    });

    broadcastBusUpdate(req, 'bus_updated', updated);
    res.json({ message: 'Bus updated successfully!', bus: updated });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update bus.', error: error.message });
  }
};

// Delete bus (Admin)
const deleteBus = async (req, res) => {
  try {
    const deleted = await Bus.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Bus not found.' });
    broadcastBusUpdate(req, 'bus_deleted', { _id: req.params.id });
    res.json({ message: 'Bus deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete bus.', error: error.message });
  }
};

// Driver Action: Start Trip
const startTrip = async (req, res) => {
  try {
    const { id } = req.params;
    const bus = await Bus.findById(id);
    if (!bus) return res.status(404).json({ message: 'Bus not found.' });

    const route = await Route.findById(bus.routeId);
    if (!route || !route.stops || route.stops.length === 0) {
      return res.status(400).json({ message: 'Cannot start trip without an assigned route with stops.' });
    }

    const firstStop = route.stops[0];
    const secondStop = route.stops.length > 1 ? route.stops[1] : firstStop;
    const nextEta = secondStop.estimatedTimeFromPrevious || 10;

    const updatedBus = await Bus.findByIdAndUpdate(id, {
      status: 'Running',
      currentStopId: firstStop.stopId,
      currentStopName: firstStop.name,
      nextStopId: secondStop.stopId,
      nextStopName: secondStop.name,
      estimatedArrivalMinutes: nextEta,
      delayMinutes: 0,
      delayReason: '',
      tripStartedAt: new Date().toISOString()
    });

    broadcastBusUpdate(req, 'trip_started', updatedBus);
    res.json({ message: `Trip started for ${bus.busNumber}!`, bus: updatedBus });
  } catch (error) {
    res.status(500).json({ message: 'Failed to start trip.', error: error.message });
  }
};

// Driver Action: Advance to Next Stop
const advanceStop = async (req, res) => {
  try {
    const { id } = req.params;
    const bus = await Bus.findById(id);
    if (!bus) return res.status(404).json({ message: 'Bus not found.' });

    const route = await Route.findById(bus.routeId);
    if (!route || !route.stops || route.stops.length === 0) {
      return res.status(400).json({ message: 'Route stops not found.' });
    }

    const stops = route.stops;
    // Find current stop index
    let currentIdx = stops.findIndex(s => s.stopId === bus.nextStopId);
    if (currentIdx === -1) {
      currentIdx = stops.findIndex(s => s.stopId === bus.currentStopId);
      currentIdx = currentIdx !== -1 ? currentIdx + 1 : 0;
    }

    if (currentIdx >= stops.length) {
      // Reached destination / terminal stop
      const lastStop = stops[stops.length - 1];
      const updatedBus = await Bus.findByIdAndUpdate(id, {
        status: 'Completed',
        currentStopId: lastStop.stopId,
        currentStopName: lastStop.name,
        nextStopId: '',
        nextStopName: 'Destination Reached (Trip Complete)',
        estimatedArrivalMinutes: 0
      });
      broadcastBusUpdate(req, 'trip_ended', updatedBus);
      return res.json({ message: 'Trip completed! Reached final stop.', bus: updatedBus });
    }

    const reachedStop = stops[currentIdx];
    const upcomingIdx = currentIdx + 1;
    const hasNext = upcomingIdx < stops.length;
    const nextStop = hasNext ? stops[upcomingIdx] : null;
    const nextEta = nextStop ? (nextStop.estimatedTimeFromPrevious || 8) : 0;

    const updatedBus = await Bus.findByIdAndUpdate(id, {
      status: 'Running',
      currentStopId: reachedStop.stopId,
      currentStopName: reachedStop.name,
      nextStopId: nextStop ? nextStop.stopId : '',
      nextStopName: nextStop ? nextStop.name : 'College Campus Terminal',
      estimatedArrivalMinutes: nextEta
    });

    broadcastBusUpdate(req, 'stop_reached', {
      bus: updatedBus,
      reachedStopName: reachedStop.name,
      nextStopName: nextStop ? nextStop.name : 'Final Stop'
    });

    res.json({
      message: `Updated! Bus arrived at ${reachedStop.name}.`,
      bus: updatedBus
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to advance stop.', error: error.message });
  }
};

// Driver Action: Report Delay
const reportDelay = async (req, res) => {
  try {
    const { id } = req.params;
    const { delayMinutes, delayReason } = req.body;

    const bus = await Bus.findById(id);
    if (!bus) return res.status(404).json({ message: 'Bus not found.' });

    const delay = Number(delayMinutes) || 10;
    const reason = delayReason || 'Traffic delay';

    const updatedBus = await Bus.findByIdAndUpdate(id, {
      status: 'Delayed',
      delayMinutes: delay,
      delayReason: reason,
      estimatedArrivalMinutes: (bus.estimatedArrivalMinutes || 5) + delay
    });

    broadcastBusUpdate(req, 'bus_delayed', {
      bus: updatedBus,
      delayMinutes: delay,
      delayReason: reason
    });

    res.json({ message: `Delay of ${delay} mins reported for ${bus.busNumber}.`, bus: updatedBus });
  } catch (error) {
    res.status(500).json({ message: 'Failed to report delay.', error: error.message });
  }
};

// Driver Action: End Trip
const endTrip = async (req, res) => {
  try {
    const { id } = req.params;
    const bus = await Bus.findById(id);
    if (!bus) return res.status(404).json({ message: 'Bus not found.' });

    const updatedBus = await Bus.findByIdAndUpdate(id, {
      status: 'Completed',
      nextStopId: '',
      nextStopName: 'Trip Ended',
      estimatedArrivalMinutes: 0
    });

    broadcastBusUpdate(req, 'trip_ended', updatedBus);
    res.json({ message: `Trip marked as completed for ${bus.busNumber}!`, bus: updatedBus });
  } catch (error) {
    res.status(500).json({ message: 'Failed to end trip.', error: error.message });
  }
};

// Update occupancy
const updateOccupancy = async (req, res) => {
  try {
    const { id } = req.params;
    const { currentOccupancy } = req.body;

    const updatedBus = await Bus.findByIdAndUpdate(id, {
      currentOccupancy: Number(currentOccupancy) || 0
    });

    broadcastBusUpdate(req, 'bus_updated', updatedBus);
    res.json({ message: 'Occupancy updated.', bus: updatedBus });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update occupancy.', error: error.message });
  }
};

module.exports = {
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
};
