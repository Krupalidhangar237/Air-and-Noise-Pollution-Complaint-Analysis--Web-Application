import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldAlert, Lock, Mail, ArrowRight, AlertCircle, KeyRound } from 'lucide-react';
import { authApi } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { loginWithToken } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await authApi.login(email, password);
      if (data.user.role !== 'admin' && data.user.role !== 'superadmin') {
        setError('Unauthorized access. This portal is strictly restricted to designated administrative officers.');
        return;
      }
      loginWithToken(data.access_token, data.user);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Administrative authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ paddingTop: '3.5rem', paddingBottom: '4rem', display: 'flex', justifyContent: 'center' }}>
      <div className="card" style={{ maxWidth: '440px', width: '100%', padding: '2.25rem', borderTop: '4px solid #1e3a8a' }}>
        
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div style={{
            backgroundColor: '#1e3a8a',
            color: '#ffffff',
            width: '46px',
            height: '46px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 0.75rem auto'
          }}>
            <ShieldAlert size={26} />
          </div>
          <span style={{ fontSize: '0.6875rem', fontWeight: 800, color: '#1e3a8a', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            ParyavaranX Administration
          </span>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-text-main)', marginTop: '0.25rem' }}>
            Administrative Sign In
          </h2>
          <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-subtle)', marginTop: '0.25rem' }}>
            Authorized access for environmental officers, municipal inspectors, and enforcement cells
          </p>
        </div>

        {error && (
          <div style={{
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#b91c1c',
            padding: '0.75rem',
            borderRadius: '8px',
            fontSize: '0.8125rem',
            marginBottom: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} autoComplete="off">
          <div className="form-group">
            <label className="form-label">Official Email</label>
            <input
              type="email"
              name="admin_email"
              id="admin_email_input"
              autoComplete="off"
              required
              placeholder="Enter official email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              name="admin_pwd"
              id="admin_password_input"
              autoComplete="current-password"
              required
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-input"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.75rem', backgroundColor: '#1e3a8a', borderColor: '#1e3a8a' }}
          >
            {loading ? 'Verifying Credentials...' : 'Sign In as Officer'}
            <ArrowRight size={16} />
          </button>
        </form>

        <div style={{
          marginTop: '1.75rem',
          padding: '1rem',
          backgroundColor: 'var(--color-bg-cream)',
          border: '1px solid var(--color-border)',
          borderRadius: '10px',
          fontSize: '0.8125rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem', fontWeight: 700, color: 'var(--color-primary)' }}>
            <KeyRound size={16} />
            <span>Invitation-Only Registration</span>
          </div>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.75rem', lineHeight: 1.5, marginBottom: '0.5rem' }}>
            New administrators must possess a single-use token issued by an existing supervisor. Public administrator signups are strictly blocked.
          </p>
          <Link to="/admin/register" style={{ color: 'var(--color-primary-light)', fontWeight: 700, fontSize: '0.75rem' }}>
            Redeem Administrator Invitation Token →
          </Link>
        </div>

      </div>
    </div>
  );
}
