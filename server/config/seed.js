const bcrypt = require('bcryptjs');
const { User, Bus, Route, Stop, Schedule, Announcement } = require('../models');

const seedDatabase = async (force = false) => {
  try {
    const userCount = await User.countDocuments();
    if (userCount > 0 && !force) {
      console.log('📦 Database already seeded. Skipping initial seeding.');
      return;
    }

    if (force) {
      console.log('🔄 Force reset: clearing existing collections...');
      await Promise.all([
        User.deleteMany({}),
        Bus.deleteMany({}),
        Route.deleteMany({}),
        Stop.deleteMany({}),
        Schedule.deleteMany({}),
        Announcement.deleteMany({})
      ]);
    }

    console.log('🌱 Seeding database with initial transit data...');

    const salt = await bcrypt.genSalt(10);
    const hashPassword = (pw) => bcrypt.hashSync(pw, salt);

    // 1. Stops
    const stops = [
      { _id: 'stp-1', name: 'College Main Campus Gate', landmark: 'Admin Building Gate 1', estimatedTimeFromPrevious: 0 },
      { _id: 'stp-2', name: 'Narhe Ambegaon Flyover', landmark: 'Navale Bridge junction', estimatedTimeFromPrevious: 8 },
      { _id: 'stp-3', name: 'Katraj Chowk Bus Stand', landmark: 'Near Rajiv Gandhi Zoo', estimatedTimeFromPrevious: 12 },
      { _id: 'stp-4', name: 'Kondhwa Budruk Junction', landmark: 'Khadi Machine Chowk', estimatedTimeFromPrevious: 10 },
      { _id: 'stp-5', name: 'Wanowrie Command Hospital', landmark: 'Kedari Nagar Corner', estimatedTimeFromPrevious: 8 },
      { _id: 'stp-6', name: 'Hinjawadi IT Park Phase 1', landmark: 'Infosys Circle', estimatedTimeFromPrevious: 0 },
      { _id: 'stp-7', name: 'Wakad Highway Bridge', landmark: 'Ginger Hotel Junction', estimatedTimeFromPrevious: 10 },
      { _id: 'stp-8', name: 'Aundh Parihar Chowk', landmark: 'Bremen Chowk Subway', estimatedTimeFromPrevious: 12 },
      { _id: 'stp-9', name: 'Shivajinagar Station', landmark: 'COEP Ground', estimatedTimeFromPrevious: 15 },
      { _id: 'stp-10', name: 'Swargate Central Depo', landmark: 'Jedhe Chowk', estimatedTimeFromPrevious: 10 },
      { _id: 'stp-11', name: 'Chandani Chowk', landmark: 'NDA Road Overpass', estimatedTimeFromPrevious: 0 },
      { _id: 'stp-12', name: 'Kothrud Stand', landmark: 'Karve Statue', estimatedTimeFromPrevious: 10 },
      { _id: 'stp-13', name: 'Deccan Gymkhana', landmark: 'Garware Bridge', estimatedTimeFromPrevious: 12 }
    ];
    await Stop.insertMany(stops);

    // 2. Routes
    const routes = [
      {
        _id: 'rt-1',
        routeName: 'Route 01 - Katraj Expressway Line',
        description: 'Campus to Wanowrie via Katraj Highway',
        color: '#4f46e5',
        totalDistanceKm: 18.5,
        stops: [
          { stopId: 'stp-1', name: 'College Main Campus Gate', sequence: 1, estimatedTimeFromPrevious: 0 },
          { stopId: 'stp-2', name: 'Narhe Ambegaon Flyover', sequence: 2, estimatedTimeFromPrevious: 8 },
          { stopId: 'stp-3', name: 'Katraj Chowk Bus Stand', sequence: 3, estimatedTimeFromPrevious: 12 },
          { stopId: 'stp-4', name: 'Kondhwa Budruk Junction', sequence: 4, estimatedTimeFromPrevious: 10 },
          { stopId: 'stp-5', name: 'Wanowrie Command Hospital', sequence: 5, estimatedTimeFromPrevious: 8 }
        ]
      },
      {
        _id: 'rt-2',
        routeName: 'Route 02 - Hinjawadi IT Corridor Line',
        description: 'Hinjawadi to College Campus via Aundh',
        color: '#059669',
        totalDistanceKm: 22.0,
        stops: [
          { stopId: 'stp-6', name: 'Hinjawadi IT Park Phase 1', sequence: 1, estimatedTimeFromPrevious: 0 },
          { stopId: 'stp-7', name: 'Wakad Highway Bridge', sequence: 2, estimatedTimeFromPrevious: 10 },
          { stopId: 'stp-8', name: 'Aundh Parihar Chowk', sequence: 3, estimatedTimeFromPrevious: 12 },
          { stopId: 'stp-9', name: 'Shivajinagar Station', sequence: 4, estimatedTimeFromPrevious: 15 },
          { stopId: 'stp-1', name: 'College Main Campus Gate', sequence: 5, estimatedTimeFromPrevious: 10 }
        ]
      },
      {
        _id: 'rt-3',
        routeName: 'Route 03 - Kothrud Feeder Line',
        description: 'Chandani Chowk to Campus via Swargate',
        color: '#d97706',
        totalDistanceKm: 14.0,
        stops: [
          { stopId: 'stp-11', name: 'Chandani Chowk', sequence: 1, estimatedTimeFromPrevious: 0 },
          { stopId: 'stp-12', name: 'Kothrud Stand', sequence: 2, estimatedTimeFromPrevious: 10 },
          { stopId: 'stp-13', name: 'Deccan Gymkhana', sequence: 3, estimatedTimeFromPrevious: 12 },
          { stopId: 'stp-10', name: 'Swargate Central Depo', sequence: 4, estimatedTimeFromPrevious: 10 },
          { stopId: 'stp-1', name: 'College Main Campus Gate', sequence: 5, estimatedTimeFromPrevious: 12 }
        ]
      }
    ];
    await Route.insertMany(routes);

    // 3. Users
    const users = [
      {
        _id: 'usr-admin',
        name: 'Campus Transport Admin',
        email: 'admin@college.edu',
        password: hashPassword('admin123'),
        role: 'admin',
        phone: '+91 98765 43210'
      },
      {
        _id: 'usr-driver-1',
        name: 'Rahul Patil',
        email: 'driver1@college.edu',
        password: hashPassword('driver123'),
        role: 'driver',
        phone: '+91 98220 11223',
        licenseNumber: 'MH-12-2015-004589',
        assignedBusId: 'bus-1'
      },
      {
        _id: 'usr-driver-2',
        name: 'Suresh Shinde',
        email: 'driver2@college.edu',
        password: hashPassword('driver123'),
        role: 'driver',
        phone: '+91 98221 44556',
        licenseNumber: 'MH-12-2017-009921',
        assignedBusId: 'bus-2'
      },
      {
        _id: 'usr-student-1',
        name: 'Omkumar Mahajan',
        email: 'student@college.edu',
        password: hashPassword('student123'),
        role: 'student',
        phone: '+91 99887 76655',
        rollNumber: 'CS-2024-042',
        department: 'Computer Science & Engineering',
        assignedBusId: 'bus-1',
        assignedStopId: 'stp-3'
      },
      {
        _id: 'usr-student-2',
        name: 'Priya Sharma',
        email: 'student2@college.edu',
        password: hashPassword('student123'),
        role: 'student',
        phone: '+91 99776 55443',
        rollNumber: 'IT-2024-019',
        department: 'Information Technology',
        assignedBusId: 'bus-2',
        assignedStopId: 'stp-7'
      }
    ];
    await User.insertMany(users);

    // 4. Buses
    const buses = [
      {
        _id: 'bus-1',
        busNumber: 'BUS-01',
        registrationNumber: 'MH-12-AB-1001',
        capacity: 40,
        currentOccupancy: 28,
        driverId: 'usr-driver-1',
        driverName: 'Rahul Patil',
        driverPhone: '+91 98220 11223',
        routeId: 'rt-1',
        routeName: 'Route 01 - Katraj Expressway Line',
        status: 'Running',
        currentStopId: 'stp-2',
        currentStopName: 'Narhe Ambegaon Flyover',
        nextStopId: 'stp-3',
        nextStopName: 'Katraj Chowk Bus Stand',
        estimatedArrivalMinutes: 12,
        delayMinutes: 0,
        delayReason: '',
        tripStartedAt: new Date(Date.now() - 25 * 60 * 1000)
      },
      {
        _id: 'bus-2',
        busNumber: 'BUS-02',
        registrationNumber: 'MH-12-CD-2002',
        capacity: 45,
        currentOccupancy: 34,
        driverId: 'usr-driver-2',
        driverName: 'Suresh Shinde',
        driverPhone: '+91 98221 44556',
        routeId: 'rt-2',
        routeName: 'Route 02 - Hinjawadi IT Corridor Line',
        status: 'Delayed',
        currentStopId: 'stp-7',
        currentStopName: 'Wakad Highway Bridge',
        nextStopId: 'stp-8',
        nextStopName: 'Aundh Parihar Chowk',
        estimatedArrivalMinutes: 15,
        delayMinutes: 10,
        delayReason: 'Traffic jam at Wakad underpass',
        tripStartedAt: new Date(Date.now() - 40 * 60 * 1000)
      },
      {
        _id: 'bus-3',
        busNumber: 'BUS-03',
        registrationNumber: 'MH-12-EF-3003',
        capacity: 35,
        currentOccupancy: 0,
        driverId: '',
        driverName: 'Unassigned',
        driverPhone: '',
        routeId: 'rt-3',
        routeName: 'Route 03 - Kothrud Feeder Line',
        status: 'Not Started',
        currentStopId: 'stp-11',
        currentStopName: 'Chandani Chowk',
        nextStopId: 'stp-12',
        nextStopName: 'Kothrud Stand',
        estimatedArrivalMinutes: 0,
        delayMinutes: 0,
        delayReason: '',
        tripStartedAt: null
      }
    ];
    await Bus.insertMany(buses);

    // 5. Schedules
    const schedules = [
      {
        _id: 'sch-1',
        busId: 'bus-1',
        busNumber: 'BUS-01',
        routeId: 'rt-1',
        routeName: 'Route 01 - Katraj Expressway Line',
        departureTime: '07:30 AM',
        arrivalTime: '08:20 AM',
        type: 'morning',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        isActive: true
      },
      {
        _id: 'sch-2',
        busId: 'bus-1',
        busNumber: 'BUS-01',
        routeId: 'rt-1',
        routeName: 'Route 01 - Katraj Expressway Line',
        departureTime: '05:15 PM',
        arrivalTime: '06:05 PM',
        type: 'evening',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        isActive: true
      },
      {
        _id: 'sch-3',
        busId: 'bus-2',
        busNumber: 'BUS-02',
        routeId: 'rt-2',
        routeName: 'Route 02 - Hinjawadi IT Corridor Line',
        departureTime: '07:15 AM',
        arrivalTime: '08:15 AM',
        type: 'morning',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        isActive: true
      },
      {
        _id: 'sch-4',
        busId: 'bus-2',
        busNumber: 'BUS-02',
        routeId: 'rt-2',
        routeName: 'Route 02 - Hinjawadi IT Corridor Line',
        departureTime: '05:30 PM',
        arrivalTime: '06:30 PM',
        type: 'evening',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        isActive: true
      },
      {
        _id: 'sch-5',
        busId: 'bus-3',
        busNumber: 'BUS-03',
        routeId: 'rt-3',
        routeName: 'Route 03 - Kothrud Feeder Line',
        departureTime: '07:45 AM',
        arrivalTime: '08:35 AM',
        type: 'morning',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        isActive: true
      }
    ];
    await Schedule.insertMany(schedules);

    // 6. Announcements
    const announcements = [
      {
        _id: 'anc-1',
        title: '🚌 Route 01 Real-Time Tracking Live',
        message: 'Bus tracking is now live with real-time stop updates and ETA countdown. Students can check their assigned bus from the dashboard.',
        priority: 'important',
        targetRole: 'all',
        createdBy: 'Transport Office',
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000)
      },
      {
        _id: 'anc-2',
        title: '⚠️ Heavy Traffic Notice: Wakad Bypass',
        message: 'BUS-02 is experiencing a 10-minute delay due to road resurfacing near Wakad bridge. Please plan accordingly.',
        priority: 'urgent',
        targetRole: 'all',
        createdBy: 'Traffic Desk',
        createdAt: new Date(Date.now() - 35 * 60 * 1000)
      },
      {
        _id: 'anc-3',
        title: '📋 Driver Safety Protocol Briefing',
        message: 'All drivers must tap "Reached Next Stop" at each marked station to maintain live ETA accuracy for students.',
        priority: 'normal',
        targetRole: 'driver',
        createdBy: 'Safety Officer',
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000)
      }
    ];
    await Announcement.insertMany(announcements);

    console.log('✅ MongoDB database successfully seeded with initial transit data!');
  } catch (err) {
    console.error('❌ Failed to seed database:', err.message);
  }
};

module.exports = { seedDatabase };
