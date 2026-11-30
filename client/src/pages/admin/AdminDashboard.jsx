import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { api } from '../../services/api';
import { 
  Shield, 
  Users, 
  Bus, 
  MapPin, 
  Calendar, 
  Bell, 
  Plus, 
  Trash2, 
  Edit3, 
  Radio, 
  AlertTriangle, 
  CheckCircle2, 
  RotateCcw, 
  Database,
  ArrowRight,
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const AdminDashboard = () => {
  const { user } = useAuth();
  const { liveBusUpdates } = useSocket();
  const [stats, setStats] = useState(null);
  const [buses, setBuses] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [stops, setStops] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [students, setStudents] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'buses' | 'routes' | 'drivers' | 'schedules' | 'announcements' | 'system'
  const [loading, setLoading] = useState(true);

  // Modals state
  const [showBusModal, setShowBusModal] = useState(false);
  const [busForm, setBusForm] = useState({ busNumber: '', registrationNumber: '', capacity: 40, driverId: '', routeId: '' });

  const [showRouteModal, setShowRouteModal] = useState(false);
  const [routeForm, setRouteForm] = useState({ routeName: '', description: '', stops: [] });

  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false);
  const [announcementForm, setAnnouncementForm] = useState({ title: '', message: '', priority: 'normal', targetRole: 'all' });

  const [feedback, setFeedback] = useState('');

  // Fetch all admin data
  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [statsData, busData, routeData, stopData, usersData, scheduleData, announcementData] = await Promise.all([
        api.getStats(),
        api.getBuses(),
        api.getRoutes(),
        api.getStops(),
        api.getUsers(),
        api.getSchedules(),
        api.getAnnouncements()
      ]);

      setStats(statsData);
      setBuses(busData);
      setRoutes(routeData);
      setStops(stopData);
      setDrivers(usersData.filter(u => u.role === 'driver'));
      setStudents(usersData.filter(u => u.role === 'student'));
      setSchedules(scheduleData);
      setAnnouncements(announcementData);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Update buses if socket broadcast arrives
  useEffect(() => {
    if (Object.keys(liveBusUpdates).length > 0) {
      setBuses(prev => prev.map(b => liveBusUpdates[b._id] ? { ...b, ...liveBusUpdates[b._id] } : b));
    }
  }, [liveBusUpdates]);

  // Handle Add Bus
  const handleAddBus = async (e) => {
    e.preventDefault();
    try {
      await api.createBus(busForm);
      setShowBusModal(false);
      setBusForm({ busNumber: '', registrationNumber: '', capacity: 40, driverId: '', routeId: '' });
      setFeedback('✅ Bus added successfully!');
      setTimeout(() => setFeedback(''), 4000);
      fetchAllData();
    } catch (err) {
      alert(err.message);
    }
  };

  // Handle Delete Bus
  const handleDeleteBus = async (id) => {
    if (!window.confirm('Are you sure you want to delete this bus?')) return;
    try {
      await api.deleteBus(id);
      setFeedback('Bus deleted.');
      setTimeout(() => setFeedback(''), 4000);
      fetchAllData();
    } catch (err) {
      alert(err.message);
    }
  };

  // Handle Add Route
  const handleAddRoute = async (e) => {
    e.preventDefault();
    if (!routeForm.stops || routeForm.stops.length === 0) {
      alert('Please add at least one stop.');
      return;
    }
    try {
      await api.createRoute(routeForm);
      setShowRouteModal(false);
      setRouteForm({ routeName: '', description: '', stops: [] });
      setFeedback('✅ Route created successfully!');
      setTimeout(() => setFeedback(''), 4000);
      fetchAllData();
    } catch (err) {
      alert(err.message);
    }
  };

  // Handle Delete Route
  const handleDeleteRoute = async (id) => {
    if (!window.confirm('Delete this route?')) return;
    try {
      await api.deleteRoute(id);
      fetchAllData();
    } catch (err) {
      alert(err.message);
    }
  };

  // Handle Add Announcement
  const handleAddAnnouncement = async (e) => {
    e.preventDefault();
    try {
      await api.createAnnouncement(announcementForm);
      setShowAnnouncementModal(false);
      setAnnouncementForm({ title: '', message: '', priority: 'normal', targetRole: 'all' });
      setFeedback('📢 Announcement broadcasted to all students & drivers!');
      confetti({ particleCount: 50, spread: 60 });
      setTimeout(() => setFeedback(''), 4000);
      fetchAllData();
    } catch (err) {
      alert(err.message);
    }
  };

  // Handle Delete Announcement
  const handleDeleteAnnouncement = async (id) => {
    try {
      await api.deleteAnnouncement(id);
      fetchAllData();
    } catch (err) {
      alert(err.message);
    }
  };

  // Handle Reset DB Demo
  const handleResetDemo = async () => {
    if (!window.confirm('Reset database to clean default demonstration data?')) return;
    try {
      await api.resetDemo();
      setFeedback('🔄 System data successfully reset to initial demo seeds!');
      confetti({ particleCount: 80, spread: 80 });
      setTimeout(() => setFeedback(''), 4000);
      fetchAllData();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="app-container">
      {/* Admin Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 16,
        marginBottom: 24
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>
              Administrator Console
            </h1>
            <span className="badge badge-running">Fleet Command</span>
          </div>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Centralized Transit Management • Total Fleet: {buses.length} Vehicles • Active Lines: {routes.length}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            className="btn btn-secondary btn-sm"
            onClick={handleResetDemo}
            title="Reset database to initial clean seed state"
          >
            <RotateCcw size={14} />
            <span>Reset Demo Data</span>
          </button>

          <button
            className="btn btn-primary btn-sm"
            onClick={() => setShowAnnouncementModal(true)}
          >
            <Bell size={14} />
            <span>Broadcast Notice</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div style={{
          background: 'rgba(16, 185, 129, 0.15)',
          border: '1px solid #10b981',
          color: '#10b981',
          padding: '12px 18px',
          borderRadius: 'var(--radius-md)',
          marginBottom: 20,
          fontWeight: 600,
          animation: 'fadeIn 0.2s ease-out'
        }}>
          {feedback}
        </div>
      )}

      {/* Quick Metric Counters (As requested in Module 4) */}
      <div className="grid-4" style={{ marginBottom: 24 }}>
        <div className="glass-panel" style={{ padding: '20px', borderLeft: '4px solid #6366f1' }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-faint)', textTransform: 'uppercase', fontWeight: 700 }}>
            Registered Students
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-main)', marginTop: 4 }}>
            {students.length}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#10b981', marginTop: 2 }}>
            ● Active campus commuters
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '20px', borderLeft: '4px solid #06b6d4' }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-faint)', textTransform: 'uppercase', fontWeight: 700 }}>
            Active Drivers
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-main)', marginTop: 4 }}>
            {drivers.length}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', marginTop: 2 }}>
            ● Licensed bus captains
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '20px', borderLeft: '4px solid #10b981' }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-faint)', textTransform: 'uppercase', fontWeight: 700 }}>
            Total Campus Fleet
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-main)', marginTop: 4 }}>
            {buses.length}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#10b981', marginTop: 2 }}>
            ● {buses.filter(b => b.status === 'Running' || b.status === 'Delayed').length} Running now
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '20px', borderLeft: '4px solid #f59e0b' }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-faint)', textTransform: 'uppercase', fontWeight: 700 }}>
            Active Trips
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#f59e0b', marginTop: 4 }}>
            {buses.filter(b => b.status === 'Running' || b.status === 'Delayed').length}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-faint)', marginTop: 2 }}>
            ● {buses.filter(b => b.status === 'Delayed').length} Reported delays
          </div>
        </div>
      </div>

      {/* Admin Module Tabs */}
      <div className="glass-panel" style={{ padding: '8px', marginBottom: 24, display: 'flex', gap: 8, overflowX: 'auto' }}>
        {[
          { id: 'overview', label: '📊 Live Fleet Monitor' },
          { id: 'buses', label: '🚌 Bus Management' },
          { id: 'routes', label: '🗺️ Routes & Stops' },
          { id: 'drivers', label: '👨‍✈️ Driver Roster' },
          { id: 'schedules', label: '📅 Timetables' },
          { id: 'announcements', label: '📢 Announcements' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`btn btn-sm ${activeTab === tab.id ? 'btn-primary' : 'btn-secondary'}`}
            style={{ borderRadius: 'var(--radius-sm)' }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content 1: Live Fleet Monitor */}
      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Live Fleet Overview</h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-faint)' }}>Live Fleet Updates</span>
          </div>

          <div className="grid-3">
            {buses.map((b) => (
              <div key={b._id} className="glass-panel" style={{ padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div>
                    <h4 style={{ fontSize: '1.15rem', fontWeight: 800 }}>{b.busNumber}</h4>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-faint)' }}>{b.registrationNumber}</span>
                  </div>
                  <span className={`badge ${
                    b.status === 'Running' ? 'badge-running' :
                    b.status === 'Delayed' ? 'badge-delayed' :
                    b.status === 'Completed' ? 'badge-completed' : 'badge-notstarted'
                  }`}>
                    {b.status}
                  </span>
                </div>

                <div style={{ background: 'var(--bg-elevated)', padding: 12, borderRadius: 'var(--radius-sm)', marginBottom: 12, fontSize: '0.82rem' }}>
                  <div style={{ color: 'var(--text-faint)', marginBottom: 2 }}>Route:</div>
                  <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{b.routeName || 'Unassigned'}</div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 6 }}>
                  <span style={{ color: 'var(--text-faint)' }}>Current Station:</span>
                  <span style={{ fontWeight: 600, color: '#10b981' }}>{b.currentStopName || 'Campus'}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 6 }}>
                  <span style={{ color: 'var(--text-faint)' }}>Next Stop:</span>
                  <span style={{ fontWeight: 600, color: 'var(--accent-cyan)' }}>{b.nextStopName || 'En route'}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 12 }}>
                  <span style={{ color: 'var(--text-faint)' }}>Driver:</span>
                  <span style={{ fontWeight: 600 }}>{b.driverName || 'Unassigned'}</span>
                </div>

                {b.delayMinutes > 0 && (
                  <div style={{
                    padding: '6px 10px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--warning-light)',
                    color: 'var(--warning)',
                    fontSize: '0.78rem',
                    marginBottom: 12
                  }}>
                    ⚠️ Delay: +{b.delayMinutes}m ({b.delayReason})
                  </div>
                )}

                <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 10, display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-faint)' }}>
                  <span>Occupancy: {b.currentOccupancy || 0}/{b.capacity || 40}</span>
                  <span>ETA: ~{b.estimatedArrivalMinutes || 0}m</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab Content 2: Bus Management */}
      {activeTab === 'buses' && (
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Campus Bus Fleet</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Manage vehicles, assigned routes, and drivers</p>
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => setShowBusModal(true)}>
              <Plus size={16} />
              <span>Add New Bus</span>
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-faint)' }}>
                  <th style={{ padding: '12px 10px' }}>Bus Number</th>
                  <th style={{ padding: '12px 10px' }}>Registration</th>
                  <th style={{ padding: '12px 10px' }}>Capacity</th>
                  <th style={{ padding: '12px 10px' }}>Assigned Driver</th>
                  <th style={{ padding: '12px 10px' }}>Assigned Route</th>
                  <th style={{ padding: '12px 10px' }}>Status</th>
                  <th style={{ padding: '12px 10px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {buses.map((b) => (
                  <tr key={b._id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '14px 10px', fontWeight: 700 }}>{b.busNumber}</td>
                    <td style={{ padding: '14px 10px', color: 'var(--text-muted)' }}>{b.registrationNumber}</td>
                    <td style={{ padding: '14px 10px' }}>{b.capacity} Seats</td>
                    <td style={{ padding: '14px 10px' }}>{b.driverName || 'Unassigned'}</td>
                    <td style={{ padding: '14px 10px' }}>{b.routeName || 'None'}</td>
                    <td style={{ padding: '14px 10px' }}>
                      <span className={`badge ${
                        b.status === 'Running' ? 'badge-running' :
                        b.status === 'Delayed' ? 'badge-delayed' :
                        b.status === 'Completed' ? 'badge-completed' : 'badge-notstarted'
                      }`}>
                        {b.status}
                      </span>
                    </td>
                    <td style={{ padding: '14px 10px', textAlign: 'right' }}>
                      <button
                        className="btn btn-secondary btn-sm"
                        style={{ color: '#ef4444', padding: '6px' }}
                        onClick={() => handleDeleteBus(b._id)}
                        title="Delete Bus"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab Content 3: Routes & Stops */}
      {activeTab === 'routes' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Predefined Transit Lines</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Stops and sequence order stored in MongoDB without external API costs</p>
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => setShowRouteModal(true)}>
              <Plus size={16} />
              <span>Create New Route</span>
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {routes.map((r) => (
              <div key={r._id} className="glass-panel" style={{ padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 12, height: 12, borderRadius: '50%', background: r.color || 'var(--primary)' }}></span>
                      <h4 style={{ fontSize: '1.15rem', fontWeight: 700 }}>{r.routeName}</h4>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 4 }}>
                      {r.description} • Distance: {r.totalDistanceKm || 18} km
                    </p>
                  </div>
                  <button
                    className="btn btn-secondary btn-sm"
                    style={{ color: '#ef4444', padding: '6px' }}
                    onClick={() => handleDeleteRoute(r._id)}
                    title="Delete Route"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  {r.stops?.map((s, idx) => (
                    <React.Fragment key={s.stopId || idx}>
                      <div style={{
                        padding: '6px 12px',
                        background: 'var(--bg-elevated)',
                        borderRadius: 'var(--radius-md)',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        border: '1px solid var(--border-subtle)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6
                      }}>
                        <span style={{ color: 'var(--primary)', fontWeight: 800 }}>#{idx + 1}</span>
                        <span>{s.name}</span>
                        {s.estimatedTimeFromPrevious > 0 && (
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-faint)' }}>+{s.estimatedTimeFromPrevious}m</span>
                        )}
                      </div>
                      {idx < r.stops.length - 1 && (
                        <ArrowRight size={14} color="var(--text-faint)" />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab Content 4: Driver Roster */}
      {activeTab === 'drivers' && (
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 16 }}>Authorized Bus Drivers</h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-faint)' }}>
                  <th style={{ padding: '12px 10px' }}>Name</th>
                  <th style={{ padding: '12px 10px' }}>Email</th>
                  <th style={{ padding: '12px 10px' }}>Phone</th>
                  <th style={{ padding: '12px 10px' }}>Driving License</th>
                  <th style={{ padding: '12px 10px' }}>Assigned Bus</th>
                </tr>
              </thead>
              <tbody>
                {drivers.map((d) => {
                  const assignedBus = buses.find(b => b.driverId === d._id || b._id === d.assignedBusId);
                  return (
                    <tr key={d._id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                      <td style={{ padding: '14px 10px', fontWeight: 600 }}>{d.name}</td>
                      <td style={{ padding: '14px 10px', color: 'var(--text-muted)' }}>{d.email}</td>
                      <td style={{ padding: '14px 10px' }}>{d.phone || '+91 98220 11223'}</td>
                      <td style={{ padding: '14px 10px', color: 'var(--text-faint)' }}>{d.licenseNumber || 'MH-12-2015-004589'}</td>
                      <td style={{ padding: '14px 10px' }}>
                        {assignedBus ? (
                          <span className="badge badge-running">{assignedBus.busNumber}</span>
                        ) : (
                          <span style={{ color: 'var(--text-faint)' }}>Unassigned</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab Content 5: Schedules */}
      {activeTab === 'schedules' && (
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 16 }}>Master Timetable</h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-faint)' }}>
                  <th style={{ padding: '12px 10px' }}>Bus</th>
                  <th style={{ padding: '12px 10px' }}>Route</th>
                  <th style={{ padding: '12px 10px' }}>Shift</th>
                  <th style={{ padding: '12px 10px' }}>Departure</th>
                  <th style={{ padding: '12px 10px' }}>Estimated Arrival</th>
                  <th style={{ padding: '12px 10px' }}>Active Days</th>
                </tr>
              </thead>
              <tbody>
                {schedules.map((s) => (
                  <tr key={s._id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '14px 10px', fontWeight: 700 }}>{s.busNumber}</td>
                    <td style={{ padding: '14px 10px' }}>{s.routeName}</td>
                    <td style={{ padding: '14px 10px' }}>
                      <span className={`badge ${s.type === 'morning' ? 'badge-running' : 'badge-completed'}`}>
                        {s.type}
                      </span>
                    </td>
                    <td style={{ padding: '14px 10px', fontWeight: 600, color: '#10b981' }}>{s.departureTime}</td>
                    <td style={{ padding: '14px 10px', fontWeight: 600, color: 'var(--accent-cyan)' }}>{s.arrivalTime}</td>
                    <td style={{ padding: '14px 10px', color: 'var(--text-faint)' }}>{s.days?.join(', ') || 'Mon-Sat'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab Content 6: Announcements */}
      {activeTab === 'announcements' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Announcements Broadcast Feed</h3>
            <button className="btn btn-primary btn-sm" onClick={() => setShowAnnouncementModal(true)}>
              <Plus size={16} />
              <span>Create Announcement</span>
            </button>
          </div>

          {announcements.map((a) => (
            <div key={a._id} className="glass-panel" style={{ padding: '18px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  <span className={`badge ${a.priority === 'urgent' ? 'badge-delayed' : 'badge-completed'}`}>
                    {a.priority}
                  </span>
                  <h4 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{a.title}</h4>
                </div>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{a.message}</p>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-faint)', marginTop: 6 }}>
                  Posted by {a.createdBy} • Target: {a.targetRole}
                </div>
              </div>
              <button
                className="btn btn-secondary btn-sm"
                style={{ color: '#ef4444', padding: '6px' }}
                onClick={() => handleDeleteAnnouncement(a._id)}
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Modal: Add Bus */}
      {showBusModal && (
        <div className="modal-overlay" onClick={() => setShowBusModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Add New College Bus</h3>
              <button onClick={() => setShowBusModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-faint)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddBus}>
              <div className="form-group">
                <label className="form-label">Bus Identifier (e.g. BUS-04)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="BUS-04"
                  value={busForm.busNumber}
                  onChange={(e) => setBusForm({ ...busForm, busNumber: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Registration Plate Number</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="MH-12-JK-4004"
                  value={busForm.registrationNumber}
                  onChange={(e) => setBusForm({ ...busForm, registrationNumber: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Seating Capacity</label>
                <input
                  type="number"
                  className="form-input"
                  value={busForm.capacity}
                  onChange={(e) => setBusForm({ ...busForm, capacity: Number(e.target.value) })}
                  min="10"
                  max="80"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Assign Driver</label>
                <select
                  className="form-select"
                  value={busForm.driverId}
                  onChange={(e) => setBusForm({ ...busForm, driverId: e.target.value })}
                >
                  <option value="">-- Select Driver --</option>
                  {drivers.map(d => (
                    <option key={d._id} value={d._id}>{d.name} ({d.email})</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Assign Route</label>
                <select
                  className="form-select"
                  value={busForm.routeId}
                  onChange={(e) => setBusForm({ ...busForm, routeId: e.target.value })}
                >
                  <option value="">-- Select Route --</option>
                  {routes.map(r => (
                    <option key={r._id} value={r._id}>{r.routeName}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowBusModal(false)} style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Save Bus
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Route */}
      {showRouteModal && (
        <div className="modal-overlay" onClick={() => setShowRouteModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ padding: '24px', maxWidth: 600 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Create New Bus Route</h3>
              <button onClick={() => setShowRouteModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-faint)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddRoute}>
              <div className="form-group">
                <label className="form-label">Route Title</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Route 04 - Hadapsar Express Line"
                  value={routeForm.routeName}
                  onChange={(e) => setRouteForm({ ...routeForm, routeName: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Campus to Magarpatta via Fatimanagar"
                  value={routeForm.description}
                  onChange={(e) => setRouteForm({ ...routeForm, description: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Add Sequential Stops (Select from predefined list)</label>
                <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                  <select
                    id="stopSelect"
                    className="form-select"
                    defaultValue=""
                  >
                    <option value="" disabled>Choose stop to append...</option>
                    {stops.map(s => (
                      <option key={s._id} value={s._id}>{s.name} (+{s.estimatedTimeFromPrevious}m)</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      const sel = document.getElementById('stopSelect');
                      const val = sel.value;
                      if (!val) return;
                      const s = stops.find(x => x._id === val);
                      if (s) {
                        setRouteForm(prev => ({
                          ...prev,
                          stops: [...prev.stops, { stopId: s._id, name: s.name, sequence: prev.stops.length + 1, estimatedTimeFromPrevious: s.estimatedTimeFromPrevious || 10 }]
                        }));
                      }
                    }}
                  >
                    Add
                  </button>
                </div>

                {/* Added stops preview */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 180, overflowY: 'auto' }}>
                  {routeForm.stops.map((st, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 10px', background: 'var(--bg-elevated)', borderRadius: 4, fontSize: '0.82rem' }}>
                      <span>#{i + 1} {st.name}</span>
                      <button
                        type="button"
                        onClick={() => setRouteForm(prev => ({ ...prev, stops: prev.stops.filter((_, idx) => idx !== i) }))}
                        style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  {routeForm.stops.length === 0 && (
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-faint)', fontStyle: 'italic' }}>
                      No stops added yet. Pick at least 2 stops above to form a sequential line.
                    </div>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowRouteModal(false)} style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Save Route
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Broadcast Announcement */}
      {showAnnouncementModal && (
        <div className="modal-overlay" onClick={() => setShowAnnouncementModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Bell size={20} color="var(--primary)" />
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Broadcast Announcement</h3>
              </div>
              <button onClick={() => setShowAnnouncementModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-faint)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 20 }}>
              Broadcast messages are immediately dispatched to all student dashboards without refreshing.
            </p>

            <form onSubmit={handleAddAnnouncement}>
              <div className="form-group">
                <label className="form-label">Announcement Title</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="⚠️ Special Exam Schedule for Buses"
                  value={announcementForm.title}
                  onChange={(e) => setAnnouncementForm({ ...announcementForm, title: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Full Message</label>
                <textarea
                  className="form-textarea"
                  rows={3}
                  placeholder="All buses will depart 15 minutes earlier due to final examinations..."
                  value={announcementForm.message}
                  onChange={(e) => setAnnouncementForm({ ...announcementForm, message: e.target.value })}
                  required
                />
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Priority</label>
                  <select
                    className="form-select"
                    value={announcementForm.priority}
                    onChange={(e) => setAnnouncementForm({ ...announcementForm, priority: e.target.value })}
                  >
                    <option value="normal">Normal</option>
                    <option value="important">Important</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Target Audience</label>
                  <select
                    className="form-select"
                    value={announcementForm.targetRole}
                    onChange={(e) => setAnnouncementForm({ ...announcementForm, targetRole: e.target.value })}
                  >
                    <option value="all">Everyone</option>
                    <option value="student">Students Only</option>
                    <option value="driver">Drivers Only</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAnnouncementModal(false)} style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Broadcast Live
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
