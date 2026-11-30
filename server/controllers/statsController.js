const { User, Bus, Route, Schedule, Announcement } = require('../models');
const { getDBStatus } = require('../config/db');
const { seedDatabase } = require('../config/seed');

const getAdminStats = async (req, res) => {
  try {
    const [users, buses, routes, schedules, announcements] = await Promise.all([
      User.find(),
      Bus.find(),
      Route.find(),
      Schedule.find(),
      Announcement.find()
    ]);

    const totalStudents = users.filter(u => u.role === 'student').length;
    const totalDrivers = users.filter(u => u.role === 'driver').length;
    const totalBuses = buses.length;
    const activeBuses = buses.filter(b => b.status === 'Running' || b.status === 'Delayed').length;
    const delayedBuses = buses.filter(b => b.status === 'Delayed').length;
    const completedTrips = buses.filter(b => b.status === 'Completed').length;

    res.json({
      totalStudents,
      totalDrivers,
      totalBuses,
      activeBuses,
      delayedBuses,
      completedTrips,
      totalRoutes: routes.length,
      totalSchedules: schedules.length,
      totalAnnouncements: announcements.length,
      dbStatus: getDBStatus()
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch admin statistics.', error: error.message });
  }
};

const resetDatabase = async (req, res) => {
  try {
    await seedDatabase(true);
    res.json({ message: 'System database successfully reset to clean demonstration seed data.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to reset database.', error: error.message });
  }
};

module.exports = {
  getAdminStats,
  resetDatabase
};
