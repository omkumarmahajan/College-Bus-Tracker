import React from 'react';
import { useSocket } from '../context/SocketContext';
import { Bell, AlertTriangle, CheckCircle, Clock, X, Info } from 'lucide-react';

export const LiveToast = () => {
  const { activeAlert, clearAlert } = useSocket();

  if (!activeAlert) return null;

  const getIcon = () => {
    switch (activeAlert.type) {
      case 'warning': return <AlertTriangle size={20} color="#f59e0b" />;
      case 'success': return <CheckCircle size={20} color="#10b981" />;
      case 'urgent': return <AlertTriangle size={20} color="#ef4444" />;
      default: return <Info size={20} color="#6366f1" />;
    }
  };

  const getBorderColor = () => {
    switch (activeAlert.type) {
      case 'warning': return 'var(--warning)';
      case 'success': return 'var(--success)';
      case 'urgent': return 'var(--danger)';
      default: return 'var(--primary)';
    }
  };

  return (
    <div 
      onMouseLeave={clearAlert}
      onClick={clearAlert}
      title="Click or move mouse away to dismiss"
      style={{
        position: 'fixed',
        bottom: 24,
        right: 24,
        zIndex: 9999,
        maxWidth: 380,
        width: 'calc(100% - 48px)',
        cursor: 'pointer',
      background: 'rgba(17, 23, 38, 0.95)',
      backdropFilter: 'blur(16px)',
      border: `1px solid ${getBorderColor()}`,
      borderRadius: 'var(--radius-lg)',
      boxShadow: '0 12px 35px rgba(0, 0, 0, 0.6)',
      padding: '16px',
      display: 'flex',
      alignItems: 'flex-start',
      gap: 12,
      animation: 'slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
    }}>
      <div style={{
        padding: 8,
        borderRadius: 'var(--radius-md)',
        background: 'var(--bg-elevated)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0
      }}>
        {getIcon()}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 4
        }}>
          <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-main)', lineHeight: 1.2 }}>
            {activeAlert.title}
          </h4>
          <span style={{ fontSize: '0.68rem', color: 'var(--text-faint)', marginLeft: 8 }}>
            {activeAlert.timestamp}
          </span>
        </div>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
          {activeAlert.message}
        </p>
      </div>

      <button
        onClick={clearAlert}
        style={{
          background: 'transparent',
          border: 'none',
          color: 'var(--text-faint)',
          cursor: 'pointer',
          padding: 4,
          borderRadius: 4
        }}
        title="Dismiss alert"
      >
        <X size={16} />
      </button>
    </div>
  );
};
