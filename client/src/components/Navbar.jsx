import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { 
  Bus, 
  Bell, 
  User, 
  LogOut, 
  ShieldCheck, 
  Compass, 
  CheckCircle, 
  Clock, 
  AlertTriangle,
  ChevronDown
} from 'lucide-react';

export const Navbar = ({ activeTab, onTabChange }) => {
  const { user, role, logout, quickLogin } = useAuth();
  const { liveNotifications } = useSocket();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showRoleSwitcher, setShowRoleSwitcher] = useState(false);
  const roleSwitcherRef = useRef(null);
  const notificationsRef = useRef(null);

  // Close dropdowns on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (roleSwitcherRef.current && !roleSwitcherRef.current.contains(e.target)) {
        setShowRoleSwitcher(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getRoleBadgeClass = () => {
    switch (role) {
      case 'admin': return 'badge-running';
      case 'driver': return 'badge-delayed';
      case 'student': return 'badge-completed';
      default: return 'badge-notstarted';
    }
  };

  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      background: 'rgba(255, 255, 255, 0.88)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid rgba(79, 70, 229, 0.12)',
      boxShadow: '0 4px 20px -2px rgba(15, 23, 42, 0.04)',
      padding: '12px 24px'
    }}>
      <div style={{
        maxWidth: 1300,
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16
      }}>
        {/* Brand Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }} onClick={() => onTabChange && onTabChange('dashboard')}>
          <div style={{
            width: 40,
            height: 40,
            borderRadius: 12,
            background: 'linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 15px rgba(79, 70, 229, 0.3)'
          }}>
            <Bus size={22} color="#ffffff" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.25rem',
                fontWeight: 800,
                letterSpacing: '-0.02em',
                background: 'linear-gradient(90deg, #0f172a 40%, #4f46e5 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}>
                College Bus Tracker
              </span>
              <span className={`badge ${getRoleBadgeClass()}`} style={{ fontSize: '0.7rem', padding: '2px 8px' }}>
                {role || 'Guest'}
              </span>
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-faint)' }}>
              MERN Real-Time Transit Management
            </div>
          </div>
        </div>

        {/* Right Action Bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Quick Role Switcher */}
          <div 
            ref={roleSwitcherRef}
            style={{ position: 'relative' }}
            onMouseEnter={() => setShowRoleSwitcher(true)}
            onMouseLeave={() => setShowRoleSwitcher(false)}
          >
            <button 
              className="btn btn-secondary btn-sm"
              onClick={() => setShowRoleSwitcher(!showRoleSwitcher)}
              style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem' }}
            >
              <Compass size={14} />
              <span>Switch View</span>
              <ChevronDown size={12} />
            </button>

            {showRoleSwitcher && (
              <div 
                className="glass-panel" 
                onMouseLeave={() => setShowRoleSwitcher(false)}
                style={{
                  position: 'absolute',
                  top: '110%',
                  right: 0,
                  width: 220,
                  padding: 8,
                  zIndex: 200,
                  boxShadow: 'var(--shadow-lg)'
                }}
              >
                <div style={{ fontSize: '0.72rem', color: 'var(--text-faint)', padding: '6px 8px', fontWeight: 700, textTransform: 'uppercase' }}>
                  Quick Role Switch
                </div>
                <button
                  className="btn btn-outline btn-sm"
                  style={{ width: '100%', justifyContent: 'flex-start', marginBottom: 4 }}
                  onClick={() => { quickLogin('student'); setShowRoleSwitcher(false); }}
                >
                  🎓 Student (Omkumar)
                </button>
                <button
                  className="btn btn-outline btn-sm"
                  style={{ width: '100%', justifyContent: 'flex-start', marginBottom: 4 }}
                  onClick={() => { quickLogin('driver'); setShowRoleSwitcher(false); }}
                >
                  🚌 Driver (Rahul - BUS-01)
                </button>
                <button
                  className="btn btn-outline btn-sm"
                  style={{ width: '100%', justifyContent: 'flex-start' }}
                  onClick={() => { quickLogin('admin'); setShowRoleSwitcher(false); }}
                >
                  🛡️ Admin Console
                </button>
              </div>
            )}
          </div>

          {/* Notifications Bell */}
          <div 
            ref={notificationsRef}
            style={{ position: 'relative' }}
            onMouseEnter={() => setShowNotifications(true)}
            onMouseLeave={() => setShowNotifications(false)}
          >
            <button
              className="btn btn-secondary btn-sm"
              style={{ padding: '8px 10px', position: 'relative' }}
              onClick={() => setShowNotifications(!showNotifications)}
              title="Transit Alerts & Notifications"
            >
              <Bell size={16} />
              {liveNotifications.length > 0 && (
                <span style={{
                  position: 'absolute',
                  top: -4,
                  right: -4,
                  background: 'var(--primary)',
                  color: '#fff',
                  fontSize: '0.65rem',
                  fontWeight: 800,
                  width: 17,
                  height: 17,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 0 8px var(--primary-glow)'
                }}>
                  {liveNotifications.length}
                </span>
              )}
            </button>

            {showNotifications && (
              <div 
                className="glass-panel" 
                onMouseLeave={() => setShowNotifications(false)}
                style={{
                  position: 'absolute',
                  top: '110%',
                  right: 0,
                  width: 320,
                  maxHeight: 400,
                  overflowY: 'auto',
                  padding: 12,
                  zIndex: 200,
                  boxShadow: 'var(--shadow-lg)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, paddingBottom: 6, borderBottom: '1px solid var(--border-subtle)' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>Transit Updates</span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-faint)' }}>Alerts</span>
                </div>

                {liveNotifications.length === 0 ? (
                  <div style={{ padding: '24px 12px', textAlign: 'center', color: 'var(--text-faint)', fontSize: '0.85rem' }}>
                    No recent notifications. Updates will appear in real time when drivers depart or reach stops!
                  </div>
                ) : (
                  liveNotifications.map((n) => (
                    <div key={n.id} style={{
                      padding: 10,
                      marginBottom: 8,
                      borderRadius: 'var(--radius-sm)',
                      background: n.type === 'warning' ? 'var(--warning-light)' : n.type === 'success' ? 'var(--success-light)' : 'var(--bg-elevated)',
                      border: '1px solid var(--border-subtle)'
                    }}>
                      <div style={{ fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-main)', marginBottom: 2 }}>
                        {n.title}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                        {n.message}
                      </div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-faint)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={10} />
                        <span>{n.timestamp}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* User Profile Pill & Logout */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '4px 12px 4px 6px',
              borderRadius: 20,
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border-subtle)'
            }}>
              <div style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #818cf8 0%, #6366f1 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.8rem',
                fontWeight: 700,
                color: '#fff'
              }}>
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main)', lineHeight: 1.1 }}>
                  {user?.name || 'User'}
                </span>
                <span style={{ fontSize: '0.68rem', color: 'var(--text-faint)' }}>
                  {user?.email}
                </span>
              </div>
            </div>

            <button 
              className="btn btn-secondary btn-sm" 
              onClick={logout}
              title="Sign Out"
              style={{ padding: '8px' }}
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
