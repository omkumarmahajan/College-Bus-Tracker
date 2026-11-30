import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { Navbar } from './components/Navbar';
import { LiveToast } from './components/LiveToast';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { StudentDashboard } from './pages/student/StudentDashboard';
import { DriverDashboard } from './pages/driver/DriverDashboard';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AnimatedVideoFrame } from './components/AnimatedVideoFrame';
import { Bus, RefreshCw } from 'lucide-react';

const MainApp = () => {
  const { user, isAuthenticated, loading, role, quickLogin } = useAuth();
  const [authView, setAuthView] = useState('login'); // 'login' | 'register'
  const [activeTab, setActiveTab] = useState('dashboard');

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-dark)'
      }}>
        <div style={{
          width: 56,
          height: 56,
          borderRadius: 'var(--radius-lg)',
          background: 'linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 20px rgba(79, 70, 229, 0.3)',
          marginBottom: 16
        }}>
          <Bus size={30} color="#fff" />
        </div>
        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: 6 }}>
          College Bus Tracker
        </h3>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-faint)' }}>
          Initializing Real-Time MERN Transit Engine...
        </p>
      </div>
    );
  }

  // Unauthenticated screen
  if (!isAuthenticated) {
    if (authView === 'register') {
      return (
        <div style={{ position: 'relative', minHeight: '100vh', zIndex: 2 }}>
          <AnimatedVideoFrame />
          <div style={{ position: 'relative', zIndex: 10 }}>
            <Register onSwitchToLogin={() => setAuthView('login')} />
          </div>
        </div>
      );
    }
    return (
      <div style={{ position: 'relative', minHeight: '100vh', zIndex: 2 }}>
        <AnimatedVideoFrame />
        <div style={{ position: 'relative', zIndex: 10 }}>
          <Login onSwitchToRegister={() => setAuthView('register')} />
        </div>
      </div>
    );
  }

  // Render role-specific dashboard
  const renderDashboard = () => {
    switch (role) {
      case 'admin':
        return <AdminDashboard />;
      case 'driver':
        return <DriverDashboard />;
      case 'student':
      default:
        return <StudentDashboard />;
    }
  };

  return (
    <div style={{ position: 'relative', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Animated Motion Canvas & Telemetry HUD Frame */}
      <AnimatedVideoFrame />

      <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', flex: 1 }}>
        <Navbar
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
        
        <main style={{ flex: 1 }}>
          {renderDashboard()}
        </main>

        {/* Floating Real-Time Toast */}
        <LiveToast />

        {/* Modern Rich Light Transit Footer */}
        <footer style={{
          background: 'rgba(255, 255, 255, 0.85)',
          backdropFilter: 'blur(16px)',
          borderTop: '1px solid rgba(79, 70, 229, 0.12)',
          padding: '24px 20px',
          marginTop: 40,
          textAlign: 'center',
          fontSize: '0.82rem',
          color: 'var(--text-faint)',
          boxShadow: '0 -4px 20px rgba(15, 23, 42, 0.03)'
        }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Bus size={16} color="var(--primary)" />
              <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>College Bus Tracker</span>
              <span>— MERN Stack Real-Time Bus Management & Tracking System</span>
            </div>

            <div style={{ display: 'flex', gap: 16 }}>
              <span>MongoDB + Express + React + Node.js</span>
              <span>•</span>
              <span style={{ color: '#059669', fontWeight: 600 }}>Real-Time Tracking Active</span>
              <span>•</span>
              <span>₹0 Map API Cost</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <MainApp />
      </SocketProvider>
    </AuthProvider>
  );
}
