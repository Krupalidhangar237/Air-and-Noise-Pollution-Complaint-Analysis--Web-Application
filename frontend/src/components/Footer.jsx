import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, PhoneCall, AlertTriangle } from 'lucide-react';

export default function Footer() {
  return (
    <footer style={{
      backgroundColor: '#ffffff',
      borderTop: '1px solid var(--color-border)',
      paddingTop: '3rem',
      paddingBottom: '2rem',
      marginTop: 'auto'
    }}>
      <div className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '2rem',
          marginBottom: '2.5rem'
        }}>
          {/* Column 1: Authority & Mission */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <div style={{ backgroundColor: 'var(--color-primary)', color: '#ffffff', padding: '0.35rem', borderRadius: '8px' }}>
                <Shield size={16} />
              </div>
              <span style={{ fontWeight: 800, color: 'var(--color-primary)', fontSize: '1rem', letterSpacing: '-0.02em' }}>
                ParyavaranX
              </span>
            </div>
            <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
              Air and Noise Pollution Complaint Management Portal. Connecting citizens with environmental enforcement authorities for swift resolution.
            </p>
          </div>

          {/* Column 2: Emergency Helplines */}
          <div>
            <h4 style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.75rem' }}>
              Emergency Helplines
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.8125rem', color: 'var(--color-text-secondary)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <PhoneCall size={14} color="var(--color-primary)" />
                <span>Police Emergency & Noise Cell: <strong>112</strong></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertTriangle size={14} color="var(--color-air)" />
                <span>Pollution Control Helpline: <strong>+91-22-24010437</strong></span>
              </div>
              <span>Municipal Waste & Burning Cell: <strong>1916</strong></span>
              <span>Air Quality Monitoring Cell: <strong>+91-20-25501000</strong></span>
            </div>
          </div>

          {/* Column 3: Quick Links */}
          <div>
            <h4 style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.75rem' }}>
              Platform Navigation
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.8125rem', color: 'var(--color-text-secondary)' }}>
              <Link to="/public-map" style={{ color: 'var(--color-text-main)' }}>Public Pollution Map</Link>
              <Link to="/recommendations" style={{ color: 'var(--color-text-main)' }}>Environmental Guidelines</Link>
              <Link to="/how-it-works" style={{ color: 'var(--color-text-main)' }}>Complaint Workflow & SLA</Link>
              <Link to="/about" style={{ color: 'var(--color-text-main)' }}>About ParyavaranX</Link>
              <Link to="/admin/login" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>Administrator Portal</Link>
            </div>
          </div>

          {/* Column 4: Compliance & Privacy */}
          <div>
            <h4 style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.75rem' }}>
              Statutory Standards
            </h4>
            <p style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', lineHeight: 1.5, marginBottom: '0.5rem' }}>
              Compliant with the Air (Prevention and Control of Pollution) Act and Noise Pollution (Regulation and Control) Rules.
            </p>
            <div style={{
              backgroundColor: 'var(--color-bg-cream)',
              border: '1px solid var(--color-border)',
              borderRadius: '8px',
              padding: '0.5rem',
              fontSize: '0.6875rem',
              color: 'var(--color-text-secondary)'
            }}>
              <strong>Strict Privacy:</strong> Public views expose aggregate district data only. Exact citizen coordinates are never publicly shown.
            </div>
          </div>
        </div>

        <div style={{
          borderTop: '1px solid var(--color-border)',
          paddingTop: '1.5rem',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
          fontSize: '0.75rem',
          color: 'var(--color-text-subtle)'
        }}>
          <div>
            &copy; {new Date().getFullYear()} ParyavaranX Environmental Management System. All rights reserved.
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <span>Privacy Policy</span>
            <span>Terms of Use</span>
            <span>Citizen Charter</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
