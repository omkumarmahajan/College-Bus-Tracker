import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { api } from '../../services/api';
import { RouteVisualizer } from '../../components/RouteVisualizer';
import { 
  Bus, 
  Play, 
  FastForward, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  MapPin, 
  Users, 
  Minus, 
  Plus, 
  RefreshCw,
  Radio,
  ShieldCheck,
  CheckCircle2,
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const DriverDashboard = () => {
  const { user } = useAuth();
  const { liveBusUpdates } = useSocket();
  const [buses, setBuses] = useState([]);
  const [currentBus, setCurrentBus] = useState(null);
  const [route, setRoute] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [showDelayModal, setShowDelayModal] = useState(false);
  const [delayMinutes, setDelayMinutes] = useState(10);
  const [delayReason, setDelayReason] = useState('Heavy traffic congestion');
  const [successBanner, setSuccessBanner] = useState('');

  // Fetch driver assigned bus and route
  const fetchDriverData = async () => {
    try {
      setLoading(true);
      const busList = await api.getBuses();
      setBuses(busList);

      // Find driver's assigned bus (default to bus-1 if not explicitly linked)
      let myBus = busList.find(b => b.driverId === user?._id || b._id === user?.assignedBusId) || busList[0];
      if (myBus) {
        setCurrentBus(myBus);
        if (myBus.routeId) {
          const routeData = await api.getRoute(myBus.routeId);
          setRoute(routeData);
        }
      }
    } catch (err) {
      console.error('Failed to load driver data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDriverData();
  }, []);

  // Update if socket broadcast arrives for this bus
  useEffect(() => {
    if (currentBus && liveBusUpdates[currentBus._id]) {
      setCurrentBus(prev => ({
        ...prev,
        ...liveBusUpdates[currentBus._id]
      }));
    }
  }, [liveBusUpdates, currentBus]);

  // Handle Start Trip
  const handleStartTrip = async () => {
    if (!currentBus) return;
    try {
      setActionLoading(true);
      const res = await api.startTrip(currentBus._id);
      setCurrentBus(res.bus);
      setSuccessBanner(`🚀 Trip Started! Students on ${currentBus.routeName || 'this line'} are now receiving live telemetry.`);
      confetti({ particleCount: 60, spread: 60, origin: { y: 0.7 } });
      setTimeout(() => setSuccessBanner(''), 5000);
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Next Stop (Advance)
  const handleNextStop = async () => {
    if (!currentBus) return;
    try {
      setActionLoading(true);
      const res = await api.advanceStop(currentBus._id);
      setCurrentBus(res.bus);
      setSuccessBanner(`✅ Stop Advanced! Arrived at ${res.bus.currentStopName}. Next: ${res.bus.nextStopName}`);
      setTimeout(() => setSuccessBanner(''), 5000);
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Report Delay
  const handleReportDelay = async () => {
    if (!currentBus) return;
    try {
      setActionLoading(true);
      const res = await api.reportDelay(currentBus._id, { delayMinutes, delayReason });
      setCurrentBus(res.bus);
      setShowDelayModal(false);
      setSuccessBanner(`⚠️ Delay of +${delayMinutes} mins broadcasted to students.`);
      setTimeout(() => setSuccessBanner(''), 5000);
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // Handle End Trip
  const handleEndTrip = async () => {
    if (!currentBus) return;
    if (!window.confirm(`Are you sure you want to end the trip for ${currentBus.busNumber}?`)) return;
    try {
      setActionLoading(true);
      const res = await api.endTrip(currentBus._id);
      setCurrentBus(res.bus);
      setSuccessBanner(`🏁 Trip ended successfully! Great driving.`);
      confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
      setTimeout(() => setSuccessBanner(''), 5000);
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Occupancy +/-
  const handleAdjustOccupancy = async (delta) => {
    if (!currentBus) return;
    const newOccupancy = Math.max(0, Math.min(currentBus.capacity || 40, (currentBus.currentOccupancy || 0) + delta));
    try {
      const res = await api.updateOccupancy(currentBus._id, newOccupancy);
      setCurrentBus(res.bus);
    } catch (err) {
      console.error(err);
    }
  };

  const isRunning = currentBus?.status === 'Running';
  const isDelayed = currentBus?.status === 'Delayed';
  const isCompleted = currentBus?.status === 'Completed';
  const isTripActive = isRunning || isDelayed;

  if (loading) {
    return (
      <div className="app-container" style={{ textAlign: 'center', padding: '100px 0' }}>
        <RefreshCw size={36} className="spin" color="var(--primary)" />
        <p style={{ marginTop: 16 }}>Loading Driver Console...</p>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Top Cockpit Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 16,
        marginBottom: 20
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>
              Driver Cockpit
            </h1>
            <span className="badge badge-delayed">Captain Portal</span>
          </div>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Welcome, {user?.name || 'Driver'} • Assigned to {currentBus?.busNumber || 'BUS-01'} ({currentBus?.registrationNumber})
          </p>
        </div>

        {/* Change Active Bus if multiple */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--bg-elevated)', padding: 6, borderRadius: 'var(--radius-lg)' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-faint)', padding: '0 8px', fontWeight: 700 }}>
            SWITCH BUS:
          </span>
          {buses.map(b => (
            <button
              key={b._id}
              onClick={async () => {
                setCurrentBus(b);
                if (b.routeId) {
                  const r = await api.getRoute(b.routeId);
                  setRoute(r);
                }
              }}
              className={`btn btn-sm ${currentBus?._id === b._id ? 'btn-primary' : 'btn-secondary'}`}
            >
              {b.busNumber}
            </button>
          ))}
        </div>
      </div>

      {/* Success Notification Banner */}
      {successBanner && (
        <div style={{
          background: 'rgba(16, 185, 129, 0.15)',
          border: '1px solid #10b981',
          color: '#10b981',
          padding: '14px 20px',
          borderRadius: 'var(--radius-md)',
          marginBottom: 20,
          fontWeight: 600,
          animation: 'fadeIn 0.2s ease-out'
        }}>
          {successBanner}
        </div>
      )}

      {/* Main Grid: Left Controls + Right Visualizer */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: 24, marginBottom: 24 }}>
        {/* Left Column: Big Tactile Action Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Active Trip Telemetry Card */}
          <div className="glass-panel" style={{ padding: '24px', borderLeft: '5px solid var(--primary)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-faint)', textTransform: 'uppercase', fontWeight: 700 }}>
                  Assigned Bus
                </div>
                <h3 style={{ fontSize: '1.4rem', fontWeight: 800 }}>{currentBus?.busNumber}</h3>
              </div>
              <span className={`badge ${
                isRunning ? 'badge-running' :
                isDelayed ? 'badge-delayed' :
                isCompleted ? 'badge-completed' : 'badge-notstarted'
              }`} style={{ fontSize: '0.85rem', padding: '6px 14px' }}>
                {currentBus?.status}
              </span>
            </div>

            <div style={{ background: 'var(--bg-elevated)', padding: 14, borderRadius: 'var(--radius-md)', marginBottom: 18 }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-faint)', marginBottom: 4 }}>
                Current Transit Route:
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-main)' }}>
                {route?.routeName || 'Katraj Expressway Feeder'}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
              <div style={{ background: 'var(--bg-input)', padding: 12, borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-faint)' }}>CURRENT STOP</div>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: '#10b981', marginTop: 2 }}>
                  {currentBus?.currentStopName || 'Not Set'}
                </div>
              </div>

              <div style={{ background: 'var(--bg-input)', padding: 12, borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-faint)' }}>NEXT STOP</div>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--accent-cyan)', marginTop: 2 }}>
                  {currentBus?.nextStopName || 'En route'}
                </div>
              </div>
            </div>

            {/* BIG ACTION CONTROLS */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {!isTripActive ? (
                <button
                  className="btn btn-success btn-lg"
                  onClick={handleStartTrip}
                  disabled={actionLoading}
                  style={{ width: '100%', padding: '16px', fontSize: '1.1rem', fontWeight: 800 }}
                >
                  <Play size={22} fill="currentColor" />
                  <span>Start Bus Trip</span>
                </button>
              ) : (
                <>
                  <button
                    className="btn btn-primary btn-lg"
                    onClick={handleNextStop}
                    disabled={actionLoading}
                    style={{
                      width: '100%',
                      padding: '16px',
                      fontSize: '1.15rem',
                      fontWeight: 800,
                      boxShadow: '0 8px 24px var(--primary-glow)'
                    }}
                  >
                    <FastForward size={22} fill="currentColor" />
                    <span>Reached Next Stop</span>
                  </button>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <button
                      className="btn btn-warning"
                      onClick={() => setShowDelayModal(true)}
                      disabled={actionLoading}
                      style={{ padding: '12px' }}
                    >
                      <AlertTriangle size={18} />
                      <span>Report Delay</span>
                    </button>

                    <button
                      className="btn btn-danger"
                      onClick={handleEndTrip}
                      disabled={actionLoading}
                      style={{ padding: '12px' }}
                    >
                      <CheckCircle size={18} />
                      <span>End Trip</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Passenger Occupancy Control */}
          <div className="glass-panel" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Users size={18} color="var(--primary)" />
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Passenger Occupancy</h4>
              </div>
              <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-main)' }}>
                {currentBus?.currentOccupancy || 0} / {currentBus?.capacity || 40} Seats
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => handleAdjustOccupancy(-1)}
                style={{ width: 44, height: 44, padding: 0 }}
                title="Decrease passengers"
              >
                <Minus size={18} />
              </button>

              <div style={{ flex: 1, textAlign: 'center', background: 'var(--bg-elevated)', padding: '10px', borderRadius: 'var(--radius-md)' }}>
                <div style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                  {currentBus?.currentOccupancy || 0}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-faint)' }}>Boarded Students</div>
              </div>

              <button
                className="btn btn-secondary btn-sm"
                onClick={() => handleAdjustOccupancy(1)}
                style={{ width: 44, height: 44, padding: 0 }}
                title="Increase passengers"
              >
                <Plus size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Route Map & Stop Checklist */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Linear Route Map */}
          <RouteVisualizer bus={currentBus} route={route} />

          {/* Sequenced Stops Checklist */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Route Stops Sequence</h3>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-faint)' }}>
                {route?.stops?.length || 0} Total Stations
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {route?.stops?.map((stop, idx) => {
                const isCurrent = currentBus?.currentStopId === stop.stopId;
                const isNext = currentBus?.nextStopId === stop.stopId;
                const currentIdx = route.stops.findIndex(s => s.stopId === currentBus?.currentStopId);
                const isPassed = currentIdx > idx || currentBus?.status === 'Completed';

                return (
                  <div
                    key={stop.stopId || idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 16px',
                      background: isCurrent 
                        ? 'var(--primary-light)' 
                        : isNext 
                          ? 'rgba(6, 182, 212, 0.08)' 
                          : 'var(--bg-elevated)',
                      border: `1px solid ${
                        isCurrent 
                          ? 'var(--primary)' 
                          : isNext 
                            ? 'var(--accent-cyan)' 
                            : 'var(--border-subtle)'
                      }`,
                      borderRadius: 'var(--radius-md)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        background: isPassed ? '#10b981' : isCurrent ? 'var(--primary)' : 'var(--bg-input)',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.78rem',
                        fontWeight: 700
                      }}>
                        {isPassed ? <CheckCircle2 size={16} /> : idx + 1}
                      </div>

                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '0.9rem' }}>
                          {stop.name}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-faint)' }}>
                          Landmark: {stop.landmark || 'Designated Gate'} • Travel time: ~{stop.estimatedTimeFromPrevious || 10}m
                        </div>
                      </div>
                    </div>

                    <div>
                      {isCurrent && (
                        <span className="badge badge-running">
                          At Stop Now
                        </span>
                      )}
                      {isNext && (
                        <span className="badge badge-delayed" style={{ background: 'rgba(6, 182, 212, 0.15)', color: 'var(--accent-cyan)', borderColor: 'var(--accent-cyan)' }}>
                          Approaching Next
                        </span>
                      )}
                      {isPassed && (
                        <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 600 }}>
                          ✓ Cleared
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Delay Reporting Modal */}
      {showDelayModal && (
        <div className="modal-overlay" onClick={() => setShowDelayModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <AlertTriangle size={20} color="#f59e0b" />
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Report Transit Delay</h3>
              </div>
              <button
                onClick={() => setShowDelayModal(false)}
                style={{ background: 'none', border: 'none', color: 'var(--text-faint)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 20 }}>
              Broadcasting a delay immediately notifies all students and recalculates arrival times across their screens.
            </p>

            <div className="form-group">
              <label className="form-label">Delay Duration (Minutes)</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 12 }}>
                {[5, 10, 15, 25].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setDelayMinutes(m)}
                    className={`btn btn-sm ${delayMinutes === m ? 'btn-warning' : 'btn-secondary'}`}
                  >
                    +{m} min
                  </button>
                ))}
              </div>
              <input
                type="number"
                className="form-input"
                value={delayMinutes}
                onChange={(e) => setDelayMinutes(Number(e.target.value))}
                min="1"
                max="120"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Delay Reason</label>
              <select
                className="form-select"
                value={delayReason}
                onChange={(e) => setDelayReason(e.target.value)}
              >
                <option value="Heavy traffic congestion">Heavy traffic congestion</option>
                <option value="Monsoon / heavy rainfall">Monsoon / heavy rainfall</option>
                <option value="Road diversion / construction">Road diversion / construction</option>
                <option value="Vehicle inspection / maintenance">Vehicle inspection / maintenance</option>
                <option value="Minor schedule delay">Minor schedule delay</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowDelayModal(false)}
                style={{ flex: 1 }}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-warning"
                onClick={handleReportDelay}
                disabled={actionLoading}
                style={{ flex: 2 }}
              >
                {actionLoading ? 'Broadcasting...' : 'Broadcast Delay to Students'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
