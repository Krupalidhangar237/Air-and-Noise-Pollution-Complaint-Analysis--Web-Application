import React, { useState, useEffect } from 'react';
import { Shield, Wind, Volume2, BookOpen, AlertCircle, CheckCircle2, ChevronRight, Layers } from 'lucide-react';
import { Link } from 'react-router-dom';
import { publicApi } from '../api/client';
import MaharashtraMap from '../components/MaharashtraMap';

export default function PublicMapPage() {
  const [districts, setDistricts] = useState([]);
  const [summary, setSummary] = useState({
    total_complaints: 0,
    total_air: 0,
    total_noise: 0,
    total_resolved: 0
  });
  const [filterType, setFilterType] = useState('ALL'); // ALL, AIR, NOISE
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchMapData = () => {
    setLoading(true);
    setError(null);
    publicApi.getMapAggregates()
      .then((data) => {
        setDistricts(data.districts || []);
        const s = data.summary || data || {};
        setSummary({
          total_complaints: s.total_complaints ?? data.total_complaints ?? 0,
          total_air: s.total_air ?? data.total_air ?? 0,
          total_noise: s.total_noise ?? data.total_noise ?? 0,
          total_resolved: s.total_resolved ?? data.total_resolved ?? 0
        });
      })
      .catch((err) => {
        console.error('Failed to load map aggregates', err);
        setError('Unable to load real-time map statistics. Please try refreshing.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchMapData();
  }, []);

  const filteredDistricts = districts.filter((d) => {
    if (filterType === 'AIR') return d.air_count > 0;
    if (filterType === 'NOISE') return d.noise_count > 0;
    return true;
  });

  return (
    <div className="container" style={{ paddingTop: '2.5rem', paddingBottom: '3.5rem' }}>
      
      {/* Page Header */}
      <div style={{ marginBottom: '1.5rem' }} className="animate-slide-up">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.35rem' }}>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--color-primary)', letterSpacing: '-0.02em', margin: 0 }}>
            ParyavaranX Public Pollution Map
          </h1>
          <span style={{ fontSize: '0.75rem', backgroundColor: '#dcfce7', color: '#15803d', fontWeight: 700, padding: '3px 10px', borderRadius: '9999px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <span className="pulse-dot" style={{ width: '6px', height: '6px' }} /> LIVE MAP
          </span>
        </div>
        <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', margin: 0 }}>
          Real-time aggregate distribution of air emissions and noise infractions across Maharashtra.
        </p>
      </div>

      {/* Error Alert */}
      {error && (
        <div style={{
          backgroundColor: '#fef2f2',
          border: '1px solid #fecaca',
          borderRadius: '8px',
          padding: '0.875rem 1rem',
          marginBottom: '1.25rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          color: '#991b1b',
          fontSize: '0.875rem'
        }}>
          <span>{error}</span>
          <button
            onClick={fetchMapData}
            className="btn btn-secondary"
            style={{ padding: '0.3rem 0.75rem', fontSize: '0.75rem' }}
          >
            Retry
          </button>
        </div>
      )}

      {/* Statewide Metric Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem',
        marginBottom: '1.5rem'
      }} className="animate-fade-in">
        <div className="card interactive-hover" style={{ padding: '1.125rem' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Total Grievances</span>
          <h3 style={{ fontSize: '1.625rem', fontWeight: 800, color: 'var(--color-primary)', margin: '4px 0 0 0' }}>
            {loading ? '...' : summary.total_complaints.toLocaleString()}
          </h3>
        </div>
        <div className="card interactive-hover" style={{ padding: '1.125rem' }}>
          <span style={{ fontSize: '0.75rem', color: '#d97706', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Air Pollution</span>
          <h3 style={{ fontSize: '1.625rem', fontWeight: 800, color: '#d97706', margin: '4px 0 0 0' }}>
            {loading ? '...' : summary.total_air.toLocaleString()}
          </h3>
        </div>
        <div className="card interactive-hover" style={{ padding: '1.125rem' }}>
          <span style={{ fontSize: '0.75rem', color: '#2563eb', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Noise Pollution</span>
          <h3 style={{ fontSize: '1.625rem', fontWeight: 800, color: '#2563eb', margin: '4px 0 0 0' }}>
            {loading ? '...' : summary.total_noise.toLocaleString()}
          </h3>
        </div>
        <div className="card interactive-hover" style={{ padding: '1.125rem' }}>
          <span style={{ fontSize: '0.75rem', color: '#15803d', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Resolved</span>
          <h3 style={{ fontSize: '1.625rem', fontWeight: 800, color: '#15803d', margin: '4px 0 0 0' }}>
            {loading ? '...' : summary.total_resolved.toLocaleString()}
          </h3>
        </div>
      </div>

      {/* Full-Width Map Container with Filter Toolbar */}
      <div className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2.5rem', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--color-primary)', marginRight: '0.25rem' }}>
              Filter Hotspots:
            </span>
            <button
              onClick={() => setFilterType('ALL')}
              className={`btn ${filterType === 'ALL' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '0.4rem 0.85rem', fontSize: '0.8125rem', height: '34px' }}
            >
              All Districts
            </button>
            <button
              onClick={() => setFilterType('AIR')}
              className={`btn ${filterType === 'AIR' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '0.4rem 0.85rem', fontSize: '0.8125rem', height: '34px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
            >
              <Wind size={13} /> Air Hotspots
            </button>
            <button
              onClick={() => setFilterType('NOISE')}
              className={`btn ${filterType === 'NOISE' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '0.4rem 0.85rem', fontSize: '0.8125rem', height: '34px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
            >
              <Volume2 size={13} /> Noise Hotspots
            </button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.75rem', color: 'var(--color-text-subtle)' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#d97706' }} /> Air
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#2563eb' }} /> Noise
            </span>
            <span>Hover or click any district centroid circle to view incident totals</span>
          </div>
        </div>

        <MaharashtraMap
          mode="aggregate"
          districts={filteredDistricts}
          height="540px"
        />
      </div>

      {/* Statutory Guidelines & Citizen Support Section */}
      <section className="card" style={{ backgroundColor: '#ffffff', padding: '1.75rem', borderLeft: '4px solid var(--color-primary)', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'var(--color-accent-dark)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Public Health & Enforcement Guidelines
            </span>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--color-primary)', margin: '2px 0 0 0' }}>
              Environmental Regulations & Standards
            </h3>
          </div>
          <Link to="/recommendations" className="btn btn-secondary" style={{ fontSize: '0.8125rem', padding: '0.45rem 0.9rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <BookOpen size={14} /> View All Guidelines <ChevronRight size={14} />
          </Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem', fontSize: '0.875rem' }}>
          <div style={{ backgroundColor: 'var(--color-bg-warm)', padding: '1rem', borderRadius: '8px' }}>
            <h4 style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Wind size={16} color="#d97706" /> Air Quality Standards (CPCB)
            </h4>
            <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', lineHeight: 1.5, margin: 0 }}>
              Permissible 24-hr annual averages: <strong>PM2.5 ≤ 60 µg/m³</strong>, <strong>PM10 ≤ 100 µg/m³</strong>. Open waste burning and unsuppressed construction dust constitute direct violations punishable under the Air Act.
            </p>
          </div>

          <div style={{ backgroundColor: 'var(--color-bg-warm)', padding: '1rem', borderRadius: '8px' }}>
            <h4 style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Volume2 size={16} color="#2563eb" /> Noise Limits & Night Curfew
            </h4>
            <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', lineHeight: 1.5, margin: 0 }}>
              Residential ambient noise limits are <strong>55 dB(A) day</strong> and <strong>45 dB(A) night (10 PM – 6 AM)</strong>. Loudspeakers, amplified music, and high-decibel generator operation are strictly restricted at night.
            </p>
          </div>

          <div style={{ backgroundColor: 'var(--color-bg-warm)', padding: '1rem', borderRadius: '8px' }}>
            <h4 style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Shield size={16} color="var(--color-primary)" /> Incident Redressal SLA
            </h4>
            <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', lineHeight: 1.5, margin: 0 }}>
              Grievances are triaged by AI classification within seconds. Police noise teams dispatch for immediate noise infractions, and municipal / pollution control teams initiate site visits within statutory timelines.
            </p>
          </div>
        </div>
      </section>

    </div>
  );
}
