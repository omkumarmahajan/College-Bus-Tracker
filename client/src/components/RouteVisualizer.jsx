import React, { useState } from 'react';
import { Bus, MapPin, CheckCircle2, Clock, AlertTriangle, ArrowRight, Info, ShieldAlert } from 'lucide-react';

export const RouteVisualizer = ({ bus, route, interactive = true, onSelectStop }) => {
  const [selectedStop, setSelectedStop] = useState(null);

  if (!route || !route.stops || route.stops.length === 0) {
    return (
      <div className="glass-panel" style={{ padding: 24, textAlign: 'center', color: 'var(--text-faint)' }}>
        No route sequence available for this bus.
      </div>
    );
  }

  const stops = route.stops;
  const isRunning = bus?.status === 'Running';
  const isDelayed = bus?.status === 'Delayed';
  const isCompleted = bus?.status === 'Completed';

  // Find stop indices
  let currentStopIdx = -1;
  let nextStopIdx = -1;

  if (bus) {
    currentStopIdx = stops.findIndex(s => s.stopId === bus.currentStopId);
    nextStopIdx = stops.findIndex(s => s.stopId === bus.nextStopId);
  }

  // Calculate percentage of trip progress
  let progressPercent = 0;
  if (isCompleted) {
    progressPercent = 100;
  } else if (currentStopIdx >= 0) {
    progressPercent = Math.min(100, Math.round((currentStopIdx / (stops.length - 1)) * 100));
  }

  return (
    <div className="glass-panel" style={{ padding: '24px', overflow: 'hidden', position: 'relative' }}>
      {/* Route Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span style={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              background: route.color || 'var(--primary)',
              display: 'inline-block'
            }}></span>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
              {route.routeName}
            </h3>
            <span className={`badge ${
              isRunning ? 'badge-running' :
              isDelayed ? 'badge-delayed' :
              isCompleted ? 'badge-completed' : 'badge-notstarted'
            }`}>
              {bus?.status || 'Not Started'}
            </span>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            {route.description || 'Predefined sequenced college transit route'} • {route.totalDistanceKm || 15} km • {stops.length} Managed Stops
          </p>
        </div>

        {/* Live Trip Status Tag */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {isDelayed && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              background: 'var(--warning-light)',
              border: '1px solid var(--warning)',
              color: 'var(--warning)',
              padding: '6px 12px',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.82rem',
              fontWeight: 600
            }}>
              <AlertTriangle size={15} />
              <span>+{bus.delayMinutes}m Delay: {bus.delayReason || 'Traffic'}</span>
            </div>
          )}

          {isRunning && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: 'rgba(16, 185, 129, 0.1)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              padding: '6px 14px',
              borderRadius: 'var(--radius-md)'
            }}>
              <div className="pulse-dot-green"></div>
              <div style={{ fontSize: '0.82rem', color: '#10b981', fontWeight: 600 }}>
                Next: {bus.nextStopName || 'Campus'} (~{bus.estimatedArrivalMinutes || 8} min)
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Progress Bar Track */}
      <div style={{ position: 'relative', margin: '40px 10px 48px 10px' }}>
        {/* Background track line */}
        <div style={{
          position: 'absolute',
          top: '24px',
          left: '12px',
          right: '12px',
          height: '6px',
          background: 'var(--bg-elevated)',
          borderRadius: 3,
          zIndex: 1
        }}></div>

        {/* Filled active track progress */}
        <div style={{
          position: 'absolute',
          top: '24px',
          left: '12px',
          width: `calc(${progressPercent}% - 24px)`,
          maxWidth: 'calc(100% - 24px)',
          height: '6px',
          background: isDelayed ? 'linear-gradient(90deg, #10b981 0%, #f59e0b 100%)' : 'linear-gradient(90deg, #6366f1 0%, #10b981 100%)',
          borderRadius: 3,
          zIndex: 2,
          transition: 'width 0.6s cubic-bezier(0.4, 0, 0.2, 1)'
        }}></div>

        {/* Sequenced Stops along horizontal flex */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          position: 'relative',
          zIndex: 3
        }}>
          {stops.map((stop, index) => {
            const isCurrent = currentStopIdx === index;
            const isNext = nextStopIdx === index;
            const isPassed = currentStopIdx > index || isCompleted;

            return (
              <div
                key={stop.stopId || index}
                onClick={() => {
                  setSelectedStop(stop);
                  if (onSelectStop) onSelectStop(stop);
                }}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  cursor: 'pointer',
                  width: `${100 / stops.length}%`,
                  textAlign: 'center',
                  position: 'relative'
                }}
              >
                {/* Active Bus Marker sitting on stop */}
                {isCurrent && (
                  <div style={{
                    position: 'absolute',
                    top: '-38px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    animation: 'bounce 2s infinite'
                  }}>
                    <div style={{
                      padding: '4px 8px',
                      background: isDelayed ? 'var(--warning)' : 'var(--primary)',
                      color: '#ffffff',
                      borderRadius: 12,
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.4)',
                      whiteSpace: 'nowrap'
                    }}>
                      <Bus size={12} />
                      <span>{bus?.busNumber || 'BUS'} HERE</span>
                    </div>
                    <div style={{
                      width: 0,
                      height: 0,
                      borderLeft: '5px solid transparent',
                      borderRight: '5px solid transparent',
                      borderTop: `6px solid ${isDelayed ? 'var(--warning)' : 'var(--primary)'}`
                    }}></div>
                  </div>
                )}

                {/* Stop Node Circle */}
                <div style={{
                  width: isCurrent ? 42 : isNext ? 36 : 28,
                  height: isCurrent ? 42 : isNext ? 36 : 28,
                  borderRadius: '50%',
                  background: isCurrent 
                    ? (isDelayed ? '#f59e0b' : '#6366f1')
                    : isPassed 
                      ? '#10b981' 
                      : isNext 
                        ? 'var(--bg-elevated)' 
                        : 'var(--bg-surface)',
                  border: isCurrent
                    ? `4px solid ${isDelayed ? 'rgba(245, 158, 11, 0.4)' : 'rgba(99, 102, 241, 0.4)'}`
                    : isPassed
                      ? '3px solid rgba(16, 185, 129, 0.3)'
                      : isNext
                        ? '3px solid var(--accent-cyan)'
                        : '3px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: isPassed || isCurrent ? '#ffffff' : 'var(--text-muted)',
                  fontSize: isCurrent ? '0.9rem' : '0.75rem',
                  fontWeight: 700,
                  boxShadow: isCurrent 
                    ? `0 0 20px ${isDelayed ? 'var(--warning-glow)' : 'var(--primary-glow)'}` 
                    : isNext 
                      ? '0 0 12px rgba(6, 182, 212, 0.3)' 
                      : 'none',
                  transition: 'all 0.3s ease'
                }}>
                  {isPassed ? (
                    <CheckCircle2 size={16} />
                  ) : isCurrent ? (
                    <Bus size={18} />
                  ) : isNext ? (
                    <Clock size={16} color="var(--accent-cyan)" />
                  ) : (
                    <span>{index + 1}</span>
                  )}
                </div>

                {/* Stop Name & Metadata */}
                <div style={{ marginTop: 12, padding: '0 4px', maxWidth: 120 }}>
                  <div style={{
                    fontSize: '0.82rem',
                    fontWeight: isCurrent || isNext ? 700 : 500,
                    color: isCurrent ? '#ffffff' : isNext ? 'var(--accent-cyan)' : isPassed ? 'var(--text-muted)' : 'var(--text-faint)',
                    lineHeight: 1.2,
                    marginBottom: 2
                  }}>
                    {stop.name}
                  </div>
                  {stop.estimatedTimeFromPrevious > 0 && (
                    <div style={{ fontSize: '0.68rem', color: 'var(--text-faint)' }}>
                      +{stop.estimatedTimeFromPrevious}m
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Stop Details Drawer/Pill */}
      {selectedStop && (
        <div style={{
          marginTop: 16,
          padding: '12px 16px',
          background: 'var(--bg-elevated)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-subtle)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          animation: 'fadeIn 0.2s ease-out'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: 'var(--primary-light)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--primary)'
            }}>
              <MapPin size={18} />
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-main)' }}>
                Stop #{selectedStop.sequence}: {selectedStop.name}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {selectedStop.landmark || 'Standard pickup station'} • Travel interval: ~{selectedStop.estimatedTimeFromPrevious || 10} min
              </div>
            </div>
          </div>
          <button 
            className="btn btn-secondary btn-sm"
            onClick={() => setSelectedStop(null)}
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
};
