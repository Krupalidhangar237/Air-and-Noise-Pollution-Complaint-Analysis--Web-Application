import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Shield, Send, MapPin, CheckCircle2, Cpu, ArrowRight, Wind, Volume2, BookOpen, Activity, Lock, BarChart3, Check } from 'lucide-react';
import { publicApi } from '../api/client';

export default function HomePage() {
  const [stats, setStats] = useState({
    total_complaints: 0,
    air_complaints: 0,
    noise_complaints: 0,
    resolved_complaints: 0,
    resolution_percentage: 0
  });

  useEffect(() => {
    publicApi.getStatistics()
      .then(setStats)
      .catch((err) => console.error('Failed to load overview stats', err));
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem', paddingBottom: '3rem' }}>
      
      {/* Hero Section */}
      <section style={{
        backgroundColor: '#ffffff',
        borderBottom: '1px solid var(--color-border)',
        paddingTop: '3rem',
        paddingBottom: '3rem',
        boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
      }}>
        <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2.5rem', alignItems: 'center' }}>
          
          <div className="animate-slide-up">
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              backgroundColor: 'var(--color-accent-subtle)',
              color: 'var(--color-primary)',
              padding: '0.35rem 0.85rem',
              borderRadius: '9999px',
              fontSize: '0.75rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              marginBottom: '1rem'
            }}>
              <span className="pulse-dot" /> ParyavaranX Grievance Portal
            </div>

            <h1 style={{
              fontSize: '2.375rem',
              fontWeight: 800,
              color: 'var(--color-primary)',
              lineHeight: 1.18,
              marginBottom: '1rem',
              letterSpacing: '-0.025em'
            }}>
              Intelligent Air & Noise Pollution Redressal
            </h1>

            <p style={{
              fontSize: '1rem',
              color: 'var(--color-text-secondary)',
              lineHeight: 1.6,
              marginBottom: '1.5rem',
              maxWidth: '560px'
            }}>
              Report pollution incidents with real-time GPS coordinates. Calibrated AI automatically classifies grievances and routes them to designated authorities for swift resolution.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              <Link to="/citizen/submit" className="btn btn-primary interactive-hover" style={{ padding: '0.75rem 1.4rem', fontSize: '0.9375rem', height: '44px' }}>
                <Send size={16} /> Lodge Grievance
              </Link>
              <Link to="/public-map" className="btn btn-secondary interactive-hover" style={{ padding: '0.75rem 1.4rem', fontSize: '0.9375rem', height: '44px' }}>
                <MapPin size={16} /> View Pollution Map
              </Link>
            </div>
          </div>

          {/* Live Telemetry Card */}
          <div className="card-beige animate-slide-up" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', boxShadow: '0 8px 24px -4px rgba(27,67,50,0.08)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.75rem' }}>
              <span style={{ fontWeight: 700, fontSize: '0.8125rem', color: 'var(--color-primary)', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Activity size={16} color="var(--color-accent-dark)" /> Live Telemetry
              </span>
              <span style={{ fontSize: '0.6875rem', backgroundColor: '#dcfce7', color: '#15803d', fontWeight: 700, padding: '3px 8px', borderRadius: '9999px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <span className="pulse-dot" style={{ width: '6px', height: '6px' }} /> LIVE
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }}>
              <div className="card interactive-hover" style={{ padding: '0.875rem', borderRadius: '10px' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', display: 'block', fontWeight: 600 }}>Total Grievances</span>
                <span style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--color-primary)' }}>
                  {stats.total_complaints}
                </span>
              </div>

              <div className="card interactive-hover" style={{ padding: '0.875rem', borderRadius: '10px' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', display: 'block', fontWeight: 600 }}>Resolved</span>
                <span style={{ fontSize: '1.75rem', fontWeight: 800, color: '#15803d' }}>
                  {stats.resolution_percentage}%
                </span>
              </div>

              <div className="card interactive-hover" style={{ padding: '0.875rem', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                <div style={{ backgroundColor: 'var(--color-air-bg)', padding: '0.45rem', borderRadius: '8px' }}>
                  <Wind size={18} color="#d97706" />
                </div>
                <div>
                  <span style={{ fontSize: '0.6875rem', color: 'var(--color-text-subtle)', display: 'block', fontWeight: 600 }}>Air Cases</span>
                  <strong style={{ fontSize: '1.0625rem', color: '#92400e' }}>{stats.air_complaints}</strong>
                </div>
              </div>

              <div className="card interactive-hover" style={{ padding: '0.875rem', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                <div style={{ backgroundColor: 'var(--color-noise-bg)', padding: '0.45rem', borderRadius: '8px' }}>
                  <Volume2 size={18} color="#2563eb" />
                </div>
                <div>
                  <span style={{ fontSize: '0.6875rem', color: 'var(--color-text-subtle)', display: 'block', fontWeight: 600 }}>Noise Cases</span>
                  <strong style={{ fontSize: '1.0625rem', color: '#1e40af' }}>{stats.noise_complaints}</strong>
                </div>
              </div>
            </div>

            <p style={{ fontSize: '0.6875rem', color: 'var(--color-text-subtle)', margin: 0, textAlign: 'center' }}>
              Real-time verified data from ParyavaranX network
            </p>
          </div>
        </div>
      </section>

      {/* 4-Step Grievance Workflow */}
      <section className="container">
        <div style={{ textAlign: 'center', maxWidth: '560px', margin: '0 auto 2rem auto' }}>
          <h2 style={{ fontSize: '1.625rem', fontWeight: 800, color: 'var(--color-primary)', marginBottom: '0.35rem' }}>
            How ParyavaranX Works
          </h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
            Transparent 4-step resolution process with citizen verification.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
          <div className="card interactive-hover" style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', padding: '1.25rem' }}>
            <div style={{ width: '34px', height: '34px', borderRadius: '8px', backgroundColor: 'var(--color-accent-subtle)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1rem' }}>
              1
            </div>
            <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--color-primary)' }}>Lodge Grievance</h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', lineHeight: 1.45, margin: 0 }}>
              Submit complaint details with GPS coordinates and location information.
            </p>
          </div>

          <div className="card interactive-hover" style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', padding: '1.25rem' }}>
            <div style={{ width: '34px', height: '34px', borderRadius: '8px', backgroundColor: 'var(--color-accent-subtle)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1rem' }}>
              2
            </div>
            <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--color-primary)' }}>Automated Classification</h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', lineHeight: 1.45, margin: 0 }}>
              Instantly identifies the pollution category, type, and severity level.
            </p>
          </div>

          <div className="card interactive-hover" style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', padding: '1.25rem' }}>
            <div style={{ width: '34px', height: '34px', borderRadius: '8px', backgroundColor: 'var(--color-accent-subtle)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1rem' }}>
              3
            </div>
            <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--color-primary)' }}>Action & Dispatch</h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', lineHeight: 1.45, margin: 0 }}>
              Assigned to designated authorities with priority routing and notifications.
            </p>
          </div>

          <div className="card interactive-hover" style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', padding: '1.25rem' }}>
            <div style={{ width: '34px', height: '34px', borderRadius: '8px', backgroundColor: 'var(--color-accent-subtle)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1rem' }}>
              4
            </div>
            <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--color-primary)' }}>Citizen Confirmation</h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', lineHeight: 1.45, margin: 0 }}>
              Citizen verifies the resolution. Disputed cases are promptly reopened.
            </p>
          </div>
        </div>
      </section>

      {/* Platform Features */}
      <section style={{ backgroundColor: '#ffffff', borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)', padding: '2.75rem 0' }}>
        <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem', alignItems: 'center' }}>
          <div>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              backgroundColor: 'var(--color-accent-subtle)',
              color: 'var(--color-primary)',
              padding: '0.3rem 0.75rem',
              borderRadius: '9999px',
              fontSize: '0.75rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              marginBottom: '0.75rem'
            }}>
              <Cpu size={14} /> Technology
            </div>
            <h2 style={{ fontSize: '1.625rem', fontWeight: 800, color: 'var(--color-primary)', marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>
              Built for Speed, Accuracy & Privacy
            </h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', lineHeight: 1.55, marginBottom: '1.25rem' }}>
              Combining multi-task machine learning, automated priority assessment, and spatial privacy into a single platform.
            </p>
            <Link to="/how-it-works" className="btn btn-sage interactive-hover" style={{ padding: '0.55rem 1.15rem', fontSize: '0.875rem' }}>
              <BookOpen size={15} /> Learn More
            </Link>
          </div>

          <div className="card" style={{ backgroundColor: 'var(--color-bg-warm)', padding: '1.5rem' }}>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.8125rem', color: 'var(--color-text-secondary)', padding: 0, margin: 0 }}>
              <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                <CheckCircle2 size={16} color="var(--color-accent-dark)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span><strong>Smart Classification:</strong> Real-time categorization of pollution source and severity.</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                <CheckCircle2 size={16} color="var(--color-accent-dark)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span><strong>Confidence Calibration:</strong> Ambiguous cases are flagged for manual admin review.</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                <Lock size={16} color="var(--color-accent-dark)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span><strong>Geographic Privacy:</strong> Exact citizen coordinates are secured; public maps only display anonymized clusters.</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                <BarChart3 size={16} color="var(--color-accent-dark)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span><strong>Real-Time Analytics:</strong> District-wise trends and resolution performance metrics.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

    </div>
  );
}
