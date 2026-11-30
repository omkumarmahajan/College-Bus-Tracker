import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Bus, Shield, Users, ArrowRight, Sparkles, CheckCircle2, Lock, Mail } from 'lucide-react';

export const Login = ({ onSwitchToRegister }) => {
  const { login, quickLogin } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message || 'Login failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuick = async (role) => {
    setError('');
    setLoading(true);
    try {
      await quickLogin(role);
    } catch (err) {
      setError(err.message || 'Quick login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px 16px',
      position: 'relative'
    }}>
      <div style={{
        maxWidth: 1050,
        width: '100%',
        display: 'grid',
        gridTemplateColumns: '1.1fr 1fr',
        borderRadius: 'var(--radius-xl)',
        overflow: 'hidden',
        border: '1px solid var(--border-glass)',
        boxShadow: 'var(--shadow-lg)',
        background: 'var(--bg-surface)'
      }}>
        {/* Left Side: Brand & Quick Demo Access */}
        <div style={{
          padding: '44px 40px',
          background: 'linear-gradient(145deg, #f8faff 0%, #edf3ff 100%)',
          borderRight: '1px solid rgba(79, 70, 229, 0.12)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between'
        }}>
          <div>
            {/* Logo */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
              <div style={{
                width: 44,
                height: 44,
                borderRadius: 'var(--radius-md)',
                background: 'linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 18px rgba(79, 70, 229, 0.3)'
              }}>
                <Bus size={24} color="#ffffff" />
              </div>
              <div>
                <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f172a' }}>College Bus Tracker</h2>
                <div style={{ fontSize: '0.78rem', color: '#64748b' }}>MERN Stack Project Evaluation System</div>
              </div>
            </div>

            <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', marginBottom: 14, lineHeight: 1.2 }}>
              Real-Time Campus <br />
              <span style={{
                background: 'linear-gradient(90deg, #4f46e5 0%, #0284c7 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}>
                Transit Management
              </span>
            </h1>

            <p style={{ color: '#475569', fontSize: '0.92rem', marginBottom: 28, lineHeight: 1.6 }}>
              A zero-cost tracking and fleet management solution with live stop broadcasts, customized route visualizers, and role-based portals.
            </p>

            {/* Quick Login Chips for Evaluator */}
            <div style={{
              background: '#ffffff',
              border: '1px solid rgba(79, 70, 229, 0.16)',
              borderRadius: 'var(--radius-lg)',
              padding: '18px 20px',
              marginBottom: 20,
              boxShadow: '0 4px 20px rgba(79, 70, 229, 0.05)'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontSize: '0.78rem',
                color: '#4f46e5',
                fontWeight: 700,
                textTransform: 'uppercase',
                marginBottom: 12
              }}>
                <Sparkles size={14} />
                <span>1-Click Viva Demo Roles</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => handleQuick('student')}
                  disabled={loading}
                  style={{ justifyContent: 'space-between', padding: '10px 14px', fontSize: '0.85rem' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span>🎓</span>
                    <span style={{ fontWeight: 600 }}>Login as Student</span>
                  </div>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-faint)' }}>Omkumar (BUS-01)</span>
                </button>

                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => handleQuick('driver')}
                  disabled={loading}
                  style={{ justifyContent: 'space-between', padding: '10px 14px', fontSize: '0.85rem' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span>🚌</span>
                    <span style={{ fontWeight: 600 }}>Login as Driver</span>
                  </div>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-faint)' }}>Rahul Patil (BUS-01)</span>
                </button>

                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => handleQuick('admin')}
                  disabled={loading}
                  style={{ justifyContent: 'space-between', padding: '10px 14px', fontSize: '0.85rem' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span>🛡️</span>
                    <span style={{ fontWeight: 600 }}>Login as Administrator</span>
                  </div>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-faint)' }}>Full Fleet Control</span>
                </button>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: '0.78rem', color: 'var(--text-faint)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <CheckCircle2 size={13} color="#10b981" /> No Paid APIs (₹0)
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <CheckCircle2 size={13} color="#10b981" /> Instant Stop Sync
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <CheckCircle2 size={13} color="#10b981" /> JWT Auth
            </span>
          </div>
        </div>

        {/* Right Side: Credential Form */}
        <div style={{
          padding: '44px 36px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          background: 'var(--bg-surface)'
        }}>
          <div style={{ marginBottom: 24 }}>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: 6 }}>Sign In to Portal</h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              Enter your credentials to access your bus dashboard.
            </p>
          </div>

          {error && (
            <div style={{
              padding: '12px 14px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--danger-light)',
              border: '1px solid var(--danger)',
              color: '#ef4444',
              fontSize: '0.85rem',
              marginBottom: 20
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="email"
                  className="form-input"
                  placeholder="student@college.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  style={{ paddingLeft: 38 }}
                />
                <Mail size={16} color="var(--text-faint)" style={{ position: 'absolute', left: 12, top: 14 }} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="password"
                  className="form-input"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  style={{ paddingLeft: 38 }}
                />
                <Lock size={16} color="var(--text-faint)" style={{ position: 'absolute', left: 12, top: 14 }} />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={loading}
              style={{ width: '100%', marginTop: 12 }}
            >
              {loading ? 'Authenticating...' : 'Sign In with Password'}
              <ArrowRight size={18} />
            </button>
          </form>

          <div style={{
            marginTop: 28,
            paddingTop: 20,
            borderTop: '1px solid var(--border-subtle)',
            textAlign: 'center',
            fontSize: '0.88rem',
            color: 'var(--text-muted)'
          }}>
            New student?{' '}
            <button
              type="button"
              onClick={onSwitchToRegister}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--primary)',
                fontWeight: 700,
                cursor: 'pointer',
                fontSize: '0.88rem'
              }}
            >
              Create Student Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
