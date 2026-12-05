import React, { useState, useEffect } from 'react';
import { BookOpen, Wind, Volume2, CheckCircle2, Search, Building2 } from 'lucide-react';
import { publicApi } from '../api/client';

export default function RecommendationsPage() {
  const [recommendations, setRecommendations] = useState([]);
  const [filterType, setFilterType] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    publicApi.getRecommendations()
      .then(setRecommendations)
      .catch((e) => console.error('Failed to load recommendations', e))
      .finally(() => setLoading(false));
  }, []);

  const filtered = recommendations.filter((r) => {
    const matchesType = filterType === 'ALL' || r.pollution_type === filterType || r.pollution_type === 'Both';
    const matchesSearch = searchQuery === '' ||
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.source_category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  return (
    <div className="container" style={{ paddingTop: '2.5rem', paddingBottom: '3.5rem' }}>
      
      <div style={{ marginBottom: '2rem', maxWidth: '780px' }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-accent-dark)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          Official Regulatory Guidance
        </span>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-primary)', marginTop: '0.25rem', marginBottom: '0.5rem' }}>
          Fixed Pollution Prevention Recommendations
        </h1>
        <p style={{ fontSize: '0.9375rem', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
          Pre-approved statutory guidance for citizens, resident welfare associations, and site managers to mitigate environmental infractions and protect public health.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={() => setFilterType('ALL')}
            className={`btn ${filterType === 'ALL' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.45rem 1rem' }}
          >
            All Guidelines
          </button>
          <button
            onClick={() => setFilterType('Air')}
            className={`btn ${filterType === 'Air' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.45rem 1rem' }}
          >
            <Wind size={14} /> Air Pollution
          </button>
          <button
            onClick={() => setFilterType('Noise')}
            className={`btn ${filterType === 'Noise' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.45rem 1rem' }}
          >
            <Volume2 size={14} /> Noise Pollution
          </button>
        </div>

        <div style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
          <Search size={16} color="var(--color-text-subtle)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search guidelines by source (e.g. generator, construction, diesel)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="form-input"
            style={{ paddingLeft: '36px' }}
          />
        </div>
      </div>

      {/* Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {filtered.map((r) => {
          let items = [];
          try {
            items = JSON.parse(r.action_items);
          } catch (e) {
            items = [r.action_items];
          }

          const isAir = r.pollution_type === 'Air';

          return (
            <div key={r.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span className={isAir ? 'badge badge-air' : 'badge badge-noise'}>
                    {isAir ? <Wind size={12} /> : <Volume2 size={12} />} {r.pollution_type}
                  </span>
                  <span style={{ fontSize: '0.6875rem', color: 'var(--color-text-subtle)', fontWeight: 600 }}>
                    {r.source_category}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.0625rem', fontWeight: 700, color: 'var(--color-primary)', lineHeight: 1.4 }}>
                  {r.title}
                </h3>
              </div>

              <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '0.75rem' }}>
                <h4 style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-text-subtle)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                  Statutory Action Protocol
                </h4>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.8125rem', color: 'var(--color-text-secondary)' }}>
                  {items.map((item, idx) => (
                    <li key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', lineHeight: 1.5 }}>
                      <CheckCircle2 size={14} color="var(--color-accent-dark)" style={{ flexShrink: 0, marginTop: '2px' }} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div style={{
                marginTop: 'auto',
                backgroundColor: 'var(--color-bg-cream)',
                border: '1px solid var(--color-border)',
                borderRadius: '8px',
                padding: '0.625rem 0.75rem',
                fontSize: '0.75rem',
                color: 'var(--color-text-secondary)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <Building2 size={16} color="var(--color-primary)" style={{ flexShrink: 0 }} />
                <span>Responsible: <strong>{r.responsible_authority}</strong></span>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}
