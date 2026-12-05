import React, { useState, useEffect } from 'react';
import { Shield, Mail, Bell, CheckCircle2, Save, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { notificationApi } from '../api/client';

export default function CitizenProfilePage() {
  const { user } = useAuth();
  const [preferences, setPreferences] = useState({
    email_on_status_change: true,
    email_on_assignment: true,
    email_on_resolution: true
  });
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    notificationApi.getPreferences()
      .then((data) => {
        setPreferences({
          email_on_status_change: data.email_on_status_change ?? true,
          email_on_assignment: data.email_on_assignment ?? true,
          email_on_resolution: data.email_on_resolution ?? true
        });
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    try {
      await notificationApi.updatePreferences(preferences);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) {
      alert('Failed to save preferences');
    }
  };

  return (
    <div className="container" style={{ paddingTop: '2.5rem', paddingBottom: '3.5rem', maxWidth: '640px' }}>
      
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--color-primary)' }}>
          Citizen Account & Preferences
        </h1>
        <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)' }}>
          Manage your verified citizen profile and optional email notification settings
        </p>
      </div>

      {/* Profile Card */}
      <div className="card" style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
        <div style={{
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          backgroundColor: 'var(--color-accent-subtle)',
          color: 'var(--color-primary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 800,
          fontSize: '1.25rem'
        }}>
          {user?.full_name ? user.full_name[0] : 'C'}
        </div>
        <div>
          <h3 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--color-text-main)' }}>
            {user?.full_name}
          </h3>
          <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-subtle)' }}>
            {user?.email}
          </p>
          <div style={{ marginTop: '0.35rem', display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.6875rem', backgroundColor: '#dcfce7', color: '#15803d', fontWeight: 700, padding: '2px 8px', borderRadius: '9999px' }}>
            <Shield size={12} /> Verified Citizen Account
          </div>
        </div>
      </div>

      {/* Notification Preferences */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.75rem' }}>
          <Bell size={18} color="var(--color-primary)" />
          <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--color-primary)' }}>
            Email Notification Preferences
          </h3>
        </div>

        <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', marginBottom: '1.25rem' }}>
          In-app notifications are always enabled on your dashboard. You may customize which optional events trigger email dispatches:
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
          
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={preferences.email_on_status_change}
              onChange={(e) => setPreferences({ ...preferences, email_on_status_change: e.target.checked })}
              style={{ width: '18px', height: '18px', accentColor: 'var(--color-primary)' }}
            />
            <div>
              <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-main)', display: 'block' }}>
                Status Updates
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)' }}>
                Receive emails when your complaint moves between Under Review, In Progress, or Rejected.
              </span>
            </div>
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={preferences.email_on_assignment}
              onChange={(e) => setPreferences({ ...preferences, email_on_assignment: e.target.checked })}
              style={{ width: '18px', height: '18px', accentColor: 'var(--color-primary)' }}
            />
            <div>
              <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-main)', display: 'block' }}>
                Department Assignment
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)' }}>
                Receive emails when an official authority (e.g. MPCB, BMC) is assigned to investigate.
              </span>
            </div>
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={preferences.email_on_resolution}
              onChange={(e) => setPreferences({ ...preferences, email_on_resolution: e.target.checked })}
              style={{ width: '18px', height: '18px', accentColor: 'var(--color-primary)' }}
            />
            <div>
              <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-main)', display: 'block' }}>
                Resolution Notices
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)' }}>
                Receive emails when the case is marked Resolved, prompting you for confirmation.
              </span>
            </div>
          </label>

        </div>

        {saved && (
          <div style={{ backgroundColor: '#f0fdf4', color: '#166534', padding: '0.625rem', borderRadius: '8px', fontSize: '0.8125rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <CheckCircle2 size={16} /> Preferences saved successfully.
          </div>
        )}

        <button
          onClick={handleSave}
          className="btn btn-primary"
          style={{ width: '100%', padding: '0.6875rem' }}
        >
          <Save size={16} /> Save Notification Preferences
        </button>
      </div>

    </div>
  );
}
