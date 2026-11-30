import React from 'react';
import { Bus, Users, MapPin, Clock, ArrowRight, Phone, AlertTriangle } from 'lucide-react';

export const BusCard = ({ bus, isSelected, onSelect }) => {
  if (!bus) return null;

  const isRunning = bus.status === 'Running';
  const isDelayed = bus.status === 'Delayed';
  const isCompleted = bus.status === 'Completed';

  const occupancyRatio = bus.capacity ? Math.round((bus.currentOccupancy / bus.capacity) * 100) : 0;

  return (
    <div
      onClick={onSelect}
      className="glass-panel glass-panel-hover"
      style={{
        padding: '20px',
        cursor: 'pointer',
        border: isSelected ? '2px solid var(--primary)' : '1px solid var(--border-glass)',
        boxShadow: isSelected ? 'var(--shadow-glow)' : 'var(--shadow-md)',
        position: 'relative'
      }}
    >
      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 38,
            height: 38,
            borderRadius: 'var(--radius-md)',
            background: isDelayed ? 'var(--warning-light)' : isRunning ? 'var(--success-light)' : 'var(--bg-elevated)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: isDelayed ? '#f59e0b' : isRunning ? '#10b981' : 'var(--text-muted)'
          }}>
            <Bus size={20} />
          </div>
          <div>
            <h4 style={{ fontSize: '1.05rem', fontWeight: 700 }}>
              {bus.busNumber}
            </h4>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-faint)' }}>
              {bus.registrationNumber}
            </div>
          </div>
        </div>

        <span className={`badge ${
          isRunning ? 'badge-running' :
          isDelayed ? 'badge-delayed' :
          isCompleted ? 'badge-completed' : 'badge-notstarted'
        }`}>
          {bus.status}
        </span>
      </div>

      {/* Route Info */}
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-faint)', textTransform: 'uppercase', fontWeight: 700 }}>
          Assigned Line
        </div>
        <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-main)' }}>
          {bus.routeName || 'Campus Shuttle Line'}
        </div>
      </div>

      {/* Transit Stops Progress */}
      <div style={{
        background: 'var(--bg-elevated)',
        padding: '10px 12px',
        borderRadius: 'var(--radius-sm)',
        marginBottom: 14,
        display: 'flex',
        flexDirection: 'column',
        gap: 6
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem' }}>
          <span style={{ color: 'var(--text-faint)' }}>Current:</span>
          <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{bus.currentStopName || 'Campus Main Gate'}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem' }}>
          <span style={{ color: 'var(--text-faint)' }}>Next Stop:</span>
          <span style={{ fontWeight: 600, color: 'var(--accent-cyan)' }}>{bus.nextStopName || 'En route'}</span>
        </div>
        {bus.estimatedArrivalMinutes > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem' }}>
            <span style={{ color: 'var(--text-faint)' }}>Estimated ETA:</span>
            <span style={{ fontWeight: 700, color: '#10b981' }}>~{bus.estimatedArrivalMinutes} mins</span>
          </div>
        )}
      </div>

      {/* Delay Warning Tag */}
      {isDelayed && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          background: 'var(--warning-light)',
          color: 'var(--warning)',
          padding: '6px 10px',
          borderRadius: 'var(--radius-sm)',
          fontSize: '0.78rem',
          marginBottom: 12
        }}>
          <AlertTriangle size={14} />
          <span>Delay: +{bus.delayMinutes}m ({bus.delayReason})</span>
        </div>
      )}

      {/* Occupancy and Driver Footer */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-subtle)', paddingTop: 10, fontSize: '0.78rem', color: 'var(--text-muted)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Users size={14} />
          <span>{bus.currentOccupancy || 0}/{bus.capacity || 40} Seats</span>
        </div>
        <div>
          <span>Driver: </span>
          <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{bus.driverName || 'Unassigned'}</span>
        </div>
      </div>
    </div>
  );
};
