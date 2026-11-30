import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { api } from '../../services/api';
import { RouteVisualizer } from '../../components/RouteVisualizer';
import { 
  Bus, 
  MapPin, 
  Clock, 
  Phone, 
  AlertTriangle, 
  Calendar, 
  Users, 
  Radio, 
  ChevronRight, 
  Bell, 
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';

export const StudentDashboard = () => {
  const { user } = useAuth();
  const { liveBusUpdates, isConnected } = useSocket();
  const [buses, setBuses] = useState([]);
  const [selectedBusId, setSelectedBusId] = useState(user?.assignedBusId || 'bus-1');
  const [selectedBus, setSelectedBus] = useState(null);
  const [routes, setRoutes] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('live'); // 'live' | 'schedule' | 'fleet'

  // Fetch initial data
  const fetchData = async () => {
    try {
      setLoading(true);
      const [busData, routeData, scheduleData, announcementData] = await Promise.all([
        api.getBuses(),
        api.getRoutes(),
        api.getSchedules(),
        api.getAnnouncements()
      ]);

      setBuses(busData);
      setRoutes(routeData);
      setSchedules(scheduleData);
      setAnnouncements(announcementData);

      const targetBus = busData.find(b => b._id === selectedBusId) || busData[0];
      if (targetBus) {
        setSelectedBus(targetBus);
        setSelectedBusId(targetBus._id);
      }
    } catch (err) {
      console.error('Failed to load student data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Update selected bus if live update arrives via Socket.IO
  useEffect(() => {
    if (selectedBusId && liveBusUpdates[selectedBusId]) {
      setSelectedBus(prev => ({
        ...prev,
        ...liveBusUpdates[selectedBusId]
      }));
    }

    // Also update buses list
    if (Object.keys(liveBusUpdates).length > 0) {
      setBuses(prev => prev.map(b => liveBusUpdates[b._id] ? { ...b, ...liveBusUpdates[b._id] } : b));
    }
  }, [liveBusUpdates, selectedBusId]);

  // Handle bus selection change
  const handleSelectBus = (busId) => {
    setSelectedBusId(busId);
    const found = buses.find(b => b._id === busId);
    if (found) setSelectedBus(found);
  };

  const currentRoute = routes.find(r => r._id === selectedBus?.routeId);
  const isRunning = selectedBus?.status === 'Running';
  const isDelayed = selectedBus?.status === 'Delayed';
  const isCompleted = selectedBus?.status === 'Completed';

  if (loading) {
    return (
      <div className="app-container" style={{ textAlign: 'center', padding: '100px 0' }}>
        <RefreshCw size={36} className="spin" color="var(--primary)" />
        <p style={{ marginTop: 16 }}>Loading Live College Transit Data...</p>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Welcome Banner */}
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
              Welcome, {user?.name || 'Student'}
            </h1>
            <span className="badge badge-completed">Student Portal</span>
          </div>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Real-time tracking for {user?.department || 'Engineering'} • Student ID: {user?.rollNumber || 'CS-2024'}
          </p>
        </div>

        {/* Bus Selector Pills */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--bg-elevated)', padding: 6, borderRadius: 'var(--radius-lg)' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-faint)', padding: '0 8px', fontWeight: 700 }}>
            TRACK BUS:
          </span>
          {buses.map(b => (
            <button
              key={b._id}
              onClick={() => handleSelectBus(b._id)}
              className={`btn btn-sm ${selectedBusId === b._id ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '6px 14px' }}
            >
              {b.busNumber}
              {b.status === 'Running' && <span className="pulse-dot-green" style={{ width: 6, height: 6 }}></span>}
              {b.status === 'Delayed' && <span className="pulse-dot-amber" style={{ width: 6, height: 6 }}></span>}
            </button>
          ))}
        </div>
      </div>

      {/* Urgent Announcement Alert if any */}
      {announcements.length > 0 && announcements[0].priority === 'urgent' && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.12)',
          border: '1px solid rgba(239, 68, 68, 0.4)',
          borderRadius: 'var(--radius-md)',
          padding: '12px 18px',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          marginBottom: 24,
          color: '#f87171'
        }}>
          <AlertTriangle size={20} flexShrink={0} />
          <div style={{ flex: 1 }}>
            <span style={{ fontWeight: 700, marginRight: 8 }}>{announcements[0].title}:</span>
            <span style={{ fontSize: '0.88rem' }}>{announcements[0].message}</span>
          </div>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-faint)' }}>Just Now</span>
        </div>
      )}

      {/* Primary Tracking Screen */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1fr', gap: 24, marginBottom: 24 }}>
        {/* Left Column: Live Route Visualizer & Trip Progress */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Main Visualizer */}
          <RouteVisualizer bus={selectedBus} route={currentRoute} />

          {/* Tab Navigation for Lower Section */}
          <div className="glass-panel" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', gap: 12, borderBottom: '1px solid var(--border-subtle)', paddingBottom: 14, marginBottom: 16 }}>
              <button
                className={`btn btn-sm ${activeTab === 'live' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setActiveTab('live')}
              >
                <Radio size={14} /> Live Trip Telemetry
              </button>
              <button
                className={`btn btn-sm ${activeTab === 'schedule' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setActiveTab('schedule')}
              >
                <Calendar size={14} /> Bus Timetable
              </button>
              <button
                className={`btn btn-sm ${activeTab === 'fleet' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setActiveTab('fleet')}
              >
                <Bus size={14} /> All Campus Buses ({buses.length})
              </button>
            </div>

            {/* Tab 1: Live Trip Telemetry Details */}
            {activeTab === 'live' && (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                  <div style={{ background: 'var(--bg-elevated)', padding: 14, borderRadius: 'var(--radius-md)' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-faint)', textTransform: 'uppercase', fontWeight: 700 }}>
                      Current Station
                    </div>
                    <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', marginTop: 4 }}>
                      {selectedBus?.currentStopName || 'Campus Main Terminal'}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#10b981', marginTop: 2 }}>
                      ● Bus currently here
                    </div>
                  </div>

                  <div style={{ background: 'var(--bg-elevated)', padding: 14, borderRadius: 'var(--radius-md)' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-faint)', textTransform: 'uppercase', fontWeight: 700 }}>
                      Approaching Next
                    </div>
                    <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--accent-cyan)', marginTop: 4 }}>
                      {selectedBus?.nextStopName || 'College Main Gate'}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
                      Next sequential stop
                    </div>
                  </div>

                  <div style={{ background: 'var(--bg-elevated)', padding: 14, borderRadius: 'var(--radius-md)' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-faint)', textTransform: 'uppercase', fontWeight: 700 }}>
                      Estimated Arrival
                    </div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 800, color: isDelayed ? '#f59e0b' : '#10b981', marginTop: 4 }}>
                      {isCompleted ? 'Finished' : isRunning || isDelayed ? `~${selectedBus?.estimatedArrivalMinutes || 8} min` : 'Not Started'}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-faint)', marginTop: 2 }}>
                      {isDelayed ? `Delayed (+${selectedBus?.delayMinutes}m)` : 'On standard schedule'}
                    </div>
                  </div>
                </div>

                {/* Delay explanation if delayed */}
                {isDelayed && (
                  <div style={{
                    marginTop: 16,
                    padding: '12px 16px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--warning-light)',
                    border: '1px solid var(--warning)',
                    color: 'var(--warning)',
                    fontSize: '0.85rem'
                  }}>
                    <span style={{ fontWeight: 700 }}>Driver Delay Log:</span> {selectedBus?.delayReason || 'Traffic congestion en route'}
                  </div>
                )}
              </div>
            )}

            {/* Tab 2: Bus Timetable */}
            {activeTab === 'schedule' && (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-faint)' }}>
                      <th style={{ padding: '10px 8px' }}>Trip Type</th>
                      <th style={{ padding: '10px 8px' }}>Route</th>
                      <th style={{ padding: '10px 8px' }}>Departure</th>
                      <th style={{ padding: '10px 8px' }}>Expected Arrival</th>
                      <th style={{ padding: '10px 8px' }}>Days</th>
                    </tr>
                  </thead>
                  <tbody>
                    {schedules.filter(s => s.busId === selectedBusId).map((s) => (
                      <tr key={s._id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                        <td style={{ padding: '12px 8px', fontWeight: 600, textTransform: 'capitalize' }}>
                          <span className={`badge ${s.type === 'morning' ? 'badge-running' : 'badge-completed'}`}>
                            {s.type}
                          </span>
                        </td>
                        <td style={{ padding: '12px 8px', color: 'var(--text-main)' }}>{s.routeName}</td>
                        <td style={{ padding: '12px 8px', color: '#10b981', fontWeight: 600 }}>{s.departureTime}</td>
                        <td style={{ padding: '12px 8px', color: 'var(--accent-cyan)' }}>{s.arrivalTime}</td>
                        <td style={{ padding: '12px 8px', color: 'var(--text-faint)' }}>{s.days?.join(', ') || 'Mon-Sat'}</td>
                      </tr>
                    ))}
                    {schedules.filter(s => s.busId === selectedBusId).length === 0 && (
                      <tr>
                        <td colSpan="5" style={{ padding: 24, textAlign: 'center', color: 'var(--text-faint)' }}>
                          No specific schedules registered for this bus.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* Tab 3: All Campus Buses */}
            {activeTab === 'fleet' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {buses.map((b) => (
                  <div
                    key={b._id}
                    onClick={() => handleSelectBus(b._id)}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '12px 16px',
                      background: selectedBusId === b._id ? 'var(--primary-light)' : 'var(--bg-elevated)',
                      border: `1px solid ${selectedBusId === b._id ? 'var(--primary)' : 'var(--border-subtle)'}`,
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <Bus size={18} color={selectedBusId === b._id ? 'var(--primary)' : 'var(--text-muted)'} />
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '0.9rem' }}>
                          {b.busNumber} • {b.routeName || 'Line'}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-faint)' }}>
                          Current: {b.currentStopName || 'Campus'} → Next: {b.nextStopName || 'En route'}
                        </div>
                      </div>
                    </div>
                    <span className={`badge ${
                      b.status === 'Running' ? 'badge-running' :
                      b.status === 'Delayed' ? 'badge-delayed' :
                      b.status === 'Completed' ? 'badge-completed' : 'badge-notstarted'
                    }`}>
                      {b.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: "My Bus" Spec Card, Driver Info, Occupancy */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Exact Spec "My Bus" Card */}
          <div className="glass-panel" style={{ padding: '24px', borderTop: '4px solid var(--primary)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>My Bus Snapshot</h3>
              <span className={`badge ${
                isRunning ? 'badge-running' :
                isDelayed ? 'badge-delayed' :
                isCompleted ? 'badge-completed' : 'badge-notstarted'
              }`}>
                {selectedBus?.status}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 8, borderBottom: '1px solid var(--border-subtle)' }}>
                <span style={{ color: 'var(--text-faint)', fontSize: '0.85rem' }}>Bus Number:</span>
                <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>{selectedBus?.busNumber}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 8, borderBottom: '1px solid var(--border-subtle)' }}>
                <span style={{ color: 'var(--text-faint)', fontSize: '0.85rem' }}>Route:</span>
                <span style={{ fontWeight: 600, color: 'var(--text-main)', textAlign: 'right', maxWidth: 160 }}>
                  {selectedBus?.routeName || 'College ↔ City Line'}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 8, borderBottom: '1px solid var(--border-subtle)' }}>
                <span style={{ color: 'var(--text-faint)', fontSize: '0.85rem' }}>Current Stop:</span>
                <span style={{ fontWeight: 700, color: '#10b981' }}>{selectedBus?.currentStopName || 'Campus Terminal'}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 8, borderBottom: '1px solid var(--border-subtle)' }}>
                <span style={{ color: 'var(--text-faint)', fontSize: '0.85rem' }}>Next Stop:</span>
                <span style={{ fontWeight: 700, color: 'var(--accent-cyan)' }}>{selectedBus?.nextStopName || 'En Route'}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 4 }}>
                <span style={{ color: 'var(--text-faint)', fontSize: '0.85rem' }}>Estimated Arrival:</span>
                <span style={{ fontWeight: 800, fontSize: '1.05rem', color: isDelayed ? '#f59e0b' : '#10b981' }}>
                  {isCompleted ? 'Trip Finished' : isRunning || isDelayed ? `${selectedBus?.estimatedArrivalMinutes || 10} minutes` : 'Not Started'}
                </span>
              </div>
            </div>
          </div>

          {/* Driver Contact & Info Card */}
          <div className="glass-panel" style={{ padding: '20px' }}>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: 14 }}>Assigned Bus Captain</h4>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 42,
                  height: 42,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                  fontWeight: 700
                }}>
                  {selectedBus?.driverName ? selectedBus.driverName.charAt(0) : 'D'}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-main)' }}>
                    {selectedBus?.driverName || 'Rahul Patil'}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-faint)' }}>
                    {selectedBus?.driverPhone || '+91 98220 11223'}
                  </div>
                </div>
              </div>

              {selectedBus?.driverPhone && (
                <a
                  href={`tel:${selectedBus.driverPhone}`}
                  className="btn btn-secondary btn-sm"
                  style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                >
                  <Phone size={14} color="#10b981" />
                  <span>Call</span>
                </a>
              )}
            </div>
          </div>

          {/* Passenger Capacity Gauge */}
          <div className="glass-panel" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Seat Occupancy</span>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                {selectedBus?.currentOccupancy || 0} / {selectedBus?.capacity || 40} Seats
              </span>
            </div>
            <div style={{
              width: '100%',
              height: 8,
              background: 'var(--bg-elevated)',
              borderRadius: 4,
              overflow: 'hidden'
            }}>
              <div style={{
                width: `${Math.round(((selectedBus?.currentOccupancy || 0) / (selectedBus?.capacity || 40)) * 100)}%`,
                height: '100%',
                background: ((selectedBus?.currentOccupancy || 0) / (selectedBus?.capacity || 40)) > 0.85 ? '#ef4444' : 'var(--primary)',
                transition: 'width 0.4s ease'
              }}></div>
            </div>
          </div>

          {/* Recent Campus Announcements */}
          <div className="glass-panel" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <Bell size={16} color="var(--primary)" />
              <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Transit Announcements</h4>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {announcements.slice(0, 3).map((a) => (
                <div key={a._id} style={{
                  padding: 10,
                  background: 'var(--bg-elevated)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-subtle)'
                }}>
                  <div style={{ fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-main)', marginBottom: 2 }}>
                    {a.title}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {a.message}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
