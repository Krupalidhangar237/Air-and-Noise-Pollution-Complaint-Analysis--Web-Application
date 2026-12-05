import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, BarChart3, Layers, Building2, AlertTriangle, CheckCircle2, Clock, Users, ArrowRight, Eye, RefreshCw } from 'lucide-react';
import { analyticsApi } from '../api/client';
import StatusBadge from '../components/StatusBadge';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchOverview = async () => {
    try {
      const res = await analyticsApi.getOverview();
      setData(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  if (loading || !data) {
    return (
      <div className="container" style={{ paddingTop: '3rem', textAlign: 'center', color: 'var(--color-text-subtle)' }}>
        Loading system activity...
      </div>
    );
  }

  const { kpis, severity, top_categories, top_districts, department_workload } = data;

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '3.5rem' }}>
      
      {/* Top Banner */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--color-primary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              ParyavaranX Command Center
            </span>
            <span style={{ fontSize: '0.6875rem', backgroundColor: '#dcfce7', color: '#166534', fontWeight: 700, padding: '2px 8px', borderRadius: '9999px' }}>
              OPERATIONAL
            </span>
          </div>
          <h1 style={{ fontSize: '1.875rem', fontWeight: 800, color: 'var(--color-primary)', letterSpacing: '-0.02em', margin: '4px 0' }}>
            Administrative Overview & Redressal Monitoring
          </h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', margin: 0 }}>
            Supervise complaint intake, track progress, and monitor departmental dispatch across jurisdictions.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Link to="/admin/complaints" className="btn btn-primary" style={{ padding: '0.5rem 1rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Layers size={15} /> Complaints Ledger
          </Link>
        </div>
      </div>

      {/* Main KPI Status Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <div className="card" style={{ padding: '1rem' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', fontWeight: 600 }}>Total Complaints</span>
          <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-primary)' }}>{kpis.total_complaints}</h3>
        </div>
        <div className="card" style={{ padding: '1rem' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', fontWeight: 600 }}>Submitted (New)</span>
          <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#475569' }}>{kpis.submitted}</h3>
        </div>
        <div className="card" style={{ padding: '1rem' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', fontWeight: 600 }}>Under Review</span>
          <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#d97706' }}>{kpis.under_review}</h3>
        </div>
        <div className="card" style={{ padding: '1rem' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', fontWeight: 600 }}>In Progress</span>
          <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0284c7' }}>{kpis.in_progress}</h3>
        </div>
        <div className="card" style={{ padding: '1rem' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', fontWeight: 600 }}>Resolved</span>
          <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#15803d' }}>{kpis.resolved}</h3>
        </div>
        <div className="card" style={{ padding: '1rem' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', fontWeight: 600 }}>Rejected</span>
          <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#b91c1c' }}>{kpis.rejected}</h3>
        </div>
      </div>

      {/* Analytics Breakdown Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        
        {/* Severity & Type Distribution */}
        <div className="card">
          <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase', marginBottom: '1rem' }}>
            Pollution Type & Severity Breakdown
          </h3>

          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ flex: 1, backgroundColor: 'var(--color-air-bg)', padding: '0.875rem', borderRadius: '10px', border: '1px solid #fde68a' }}>
              <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#92400e' }}>AIR COMPLAINTS</span>
              <h4 style={{ fontSize: '1.375rem', fontWeight: 800, color: '#92400e' }}>{kpis.air_count}</h4>
            </div>
            <div style={{ flex: 1, backgroundColor: 'var(--color-noise-bg)', padding: '0.875rem', borderRadius: '10px', border: '1px solid #bfdbfe' }}>
              <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#1e40af' }}>NOISE COMPLAINTS</span>
              <h4 style={{ fontSize: '1.375rem', fontWeight: 800, color: '#1e40af' }}>{kpis.noise_count}</h4>
            </div>
          </div>

          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-text-subtle)', textTransform: 'uppercase', display: 'block', marginBottom: '0.5rem' }}>
            Assessed Environmental Severity
          </span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '2px' }}>
                <span style={{ color: '#b91c1c', fontWeight: 700 }}>High Severity</span>
                <strong>{severity.High}</strong>
              </div>
              <div style={{ width: '100%', height: '8px', backgroundColor: '#fee2e2', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${kpis.total_complaints > 0 ? (severity.High / kpis.total_complaints) * 100 : 0}%`, backgroundColor: '#b91c1c' }} />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '2px' }}>
                <span style={{ color: '#d97706', fontWeight: 700 }}>Medium Severity</span>
                <strong>{severity.Medium}</strong>
              </div>
              <div style={{ width: '100%', height: '8px', backgroundColor: '#fef3c7', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${kpis.total_complaints > 0 ? (severity.Medium / kpis.total_complaints) * 100 : 0}%`, backgroundColor: '#d97706' }} />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '2px' }}>
                <span style={{ color: '#15803d', fontWeight: 700 }}>Low Severity</span>
                <strong>{severity.Low}</strong>
              </div>
              <div style={{ width: '100%', height: '8px', backgroundColor: '#dcfce7', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${kpis.total_complaints > 0 ? (severity.Low / kpis.total_complaints) * 100 : 0}%`, backgroundColor: '#15803d' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Top Reported Categories */}
        <div className="card">
          <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase', marginBottom: '1rem' }}>
            Top Reported Pollution Sources
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {top_categories.map((c, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8125rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.35rem' }}>
                <span style={{ color: 'var(--color-text-main)', fontWeight: 600 }}>{c.category}</span>
                <span className="badge badge-status-submitted">{c.count} cases</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Department Workload & District Concentrations */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        
        <div className="card">
          <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase', marginBottom: '1rem' }}>
            Department Caseload Distribution
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {department_workload.map((d, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8125rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.35rem' }}>
                <span style={{ color: 'var(--color-text-main)' }}>{d.department}</span>
                <strong style={{ color: 'var(--color-primary)' }}>{d.active_cases} active cases</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase', marginBottom: '1rem' }}>
            Leading District Hotspots
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {top_districts.map((d, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8125rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.35rem' }}>
                <span style={{ color: 'var(--color-text-main)', fontWeight: 600 }}>{d.district}</span>
                <span style={{ backgroundColor: 'var(--color-accent-subtle)', color: 'var(--color-primary)', fontWeight: 700, padding: '2px 8px', borderRadius: '9999px', fontSize: '0.75rem' }}>
                  {d.count} reports
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
