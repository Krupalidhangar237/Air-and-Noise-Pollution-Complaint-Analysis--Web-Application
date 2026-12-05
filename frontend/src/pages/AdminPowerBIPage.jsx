import React, { useState, useEffect, useMemo } from 'react';
import {
  BarChart3, Download, Database, RefreshCw, Layers, CheckCircle2,
  Filter, Wind, Volume2, AlertTriangle, TrendingUp, Building2,
  MapPin, Check, Copy, ArrowUpRight, PieChart, Clock
} from 'lucide-react';
import { analyticsApi } from '../api/client';
import { formatComplaintDateTime, getTimeOfDayBadgeStyle } from '../utils/dateUtils';

export default function AdminPowerBIPage() {
  const [dataset, setDataset] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  // Interactive Filters
  const [selectedDistrict, setSelectedDistrict] = useState('ALL');
  const [selectedType, setSelectedType] = useState('ALL');
  const [selectedSeverity, setSelectedSeverity] = useState('ALL');

  const fetchDataset = async () => {
    setLoading(true);
    try {
      const data = await analyticsApi.getPowerBiDataset();
      setDataset(data || []);
    } catch (err) {
      console.error('Failed to load analytics dataset', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDataset();
  }, []);

  // Unique list of districts for filter dropdown
  const uniqueDistricts = useMemo(() => {
    const set = new Set();
    dataset.forEach(row => {
      if (row.District) set.add(row.District);
    });
    return Array.from(set).sort();
  }, [dataset]);

  // Filtered dataset based on user selections
  const filteredData = useMemo(() => {
    return dataset.filter(row => {
      if (selectedDistrict !== 'ALL' && row.District !== selectedDistrict) return false;
      if (selectedType !== 'ALL' && row.Pollution_Type !== selectedType) return false;
      if (selectedSeverity !== 'ALL' && row.Severity !== selectedSeverity) return false;
      return true;
    });
  }, [dataset, selectedDistrict, selectedType, selectedSeverity]);

  // Dynamic Metrics & Chart Computations
  const analytics = useMemo(() => {
    const total = filteredData.length;
    if (total === 0) {
      return {
        total: 0,
        airCount: 0,
        noiseCount: 0,
        airPct: 0,
        noisePct: 0,
        severityCounts: { High: 0, Medium: 0, Low: 0 },
        statusCounts: { Submitted: 0, 'Under Review': 0, 'In Progress': 0, Resolved: 0, Rejected: 0 },
        districtCounts: {},
        categoryCounts: {},
        deptCounts: {},
        dateCounts: {},
        weekdayCounts: { Monday: 0, Tuesday: 0, Wednesday: 0, Thursday: 0, Friday: 0, Saturday: 0, Sunday: 0 },
        timeOfDayCounts: { Morning: 0, Afternoon: 0, Evening: 0, Night: 0 },
        resolvedPct: 0,
        topDistrict: 'N/A',
        topSource: 'N/A'
      };
    }

    let airCount = 0;
    let noiseCount = 0;
    const severityCounts = { High: 0, Medium: 0, Low: 0 };
    const statusCounts = { Submitted: 0, 'Under Review': 0, 'In Progress': 0, Resolved: 0, Rejected: 0 };
    const districtCounts = {};
    const categoryCounts = {};
    const deptCounts = {};
    const dateCounts = {};
    const weekdayCounts = { Monday: 0, Tuesday: 0, Wednesday: 0, Thursday: 0, Friday: 0, Saturday: 0, Sunday: 0 };
    const timeOfDayCounts = { Morning: 0, Afternoon: 0, Evening: 0, Night: 0 };

    filteredData.forEach(row => {
      // Type
      if (row.Pollution_Type === 'Air') airCount++;
      else if (row.Pollution_Type === 'Noise') noiseCount++;

      // Severity
      if (row.Severity && severityCounts[row.Severity] !== undefined) {
        severityCounts[row.Severity]++;
      }

      // Status
      if (row.Status && statusCounts[row.Status] !== undefined) {
        statusCounts[row.Status]++;
      }

      // District
      const dist = row.District || 'Unknown';
      districtCounts[dist] = (districtCounts[dist] || 0) + 1;

      // Source Category
      const cat = row.Source_Category || 'Unclassified';
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;

      // Department
      const dept = row.Assigned_Department || 'Unassigned';
      deptCounts[dept] = (deptCounts[dept] || 0) + 1;

      // Date Trend & Timing Analysis
      const rawDate = row.Created_At || row.Created_Date;
      const t = formatComplaintDateTime(rawDate);
      if (t.dayOfWeek && weekdayCounts[t.dayOfWeek] !== undefined) {
        weekdayCounts[t.dayOfWeek]++;
      }
      if (t.timeOfDay && timeOfDayCounts[t.timeOfDay] !== undefined) {
        timeOfDayCounts[t.timeOfDay]++;
      }

      const dateStr = rawDate ? String(rawDate).slice(0, 10) : 'Recent';
      dateCounts[dateStr] = (dateCounts[dateStr] || 0) + 1;
    });

    const airPct = Math.round((airCount / total) * 100);
    const noisePct = 100 - airPct;
    const resolvedPct = Math.round(((statusCounts.Resolved || 0) / total) * 100);

    const sortedDistricts = Object.entries(districtCounts).sort((a, b) => b[1] - a[1]);
    const sortedCategories = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]);

    return {
      total,
      airCount,
      noiseCount,
      airPct,
      noisePct,
      severityCounts,
      statusCounts,
      districtCounts,
      categoryCounts,
      deptCounts,
      dateCounts,
      weekdayCounts,
      timeOfDayCounts,
      resolvedPct,
      topDistrict: sortedDistricts[0] ? `${sortedDistricts[0][0]} (${sortedDistricts[0][1]} cases)` : 'N/A',
      topSource: sortedCategories[0] ? `${sortedCategories[0][0]} (${sortedCategories[0][1]} cases)` : 'N/A'
    };
  }, [filteredData]);

  const downloadCSV = () => {
    if (!filteredData.length) return;
    setExporting(true);

    const headers = Object.keys(filteredData[0]);
    const csvRows = [
      headers.join(','),
      ...filteredData.map(row =>
        headers.map(header => {
          const val = row[header];
          if (val === null || val === undefined) return '""';
          const escaped = ('' + val).replace(/"/g, '""');
          return `"${escaped}"`;
        }).join(',')
      )
    ];

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `ParyavaranX_Dashboard_Export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setExporting(false);
  };

  const copySqlSnippet = () => {
    const sql = `SELECT * FROM vw_complaint_analytics;`;
    navigator.clipboard.writeText(sql);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  const resetFilters = () => {
    setSelectedDistrict('ALL');
    setSelectedType('ALL');
    setSelectedSeverity('ALL');
  };

  const isFiltered = selectedDistrict !== 'ALL' || selectedType !== 'ALL' || selectedSeverity !== 'ALL';

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '3.5rem' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.75rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--color-primary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Operational Intelligence
            </span>
            <span style={{ fontSize: '0.6875rem', backgroundColor: '#dcfce7', color: '#166534', fontWeight: 700, padding: '2px 8px', borderRadius: '9999px' }}>
              LIVE TELEMETRY
            </span>
          </div>
          <h1 style={{ fontSize: '1.875rem', fontWeight: 800, color: 'var(--color-primary)', letterSpacing: '-0.02em', margin: '4px 0' }}>
            ParyavaranX Analytics &amp; Insights Dashboard
          </h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', margin: 0 }}>
            Interactive multi-dimensional analysis, pollution source distributions, and departmental performance metrics.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button onClick={fetchDataset} className="btn btn-secondary" style={{ padding: '0.5rem 0.85rem', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <RefreshCw size={14} className={loading ? 'spin' : ''} /> Refresh Data
          </button>
          <button
            onClick={downloadCSV}
            disabled={exporting || filteredData.length === 0}
            className="btn btn-primary"
            style={{ padding: '0.5rem 1rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <Download size={14} /> Export CSV ({filteredData.length} records)
          </button>
        </div>
      </div>

      {/* Interactive Filters Bar */}
      <div className="card" style={{ padding: '1rem 1.25rem', marginBottom: '1.75rem', backgroundColor: '#ffffff', boxShadow: '0 2px 6px rgba(0,0,0,0.04)' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              <Filter size={15} /> Filter Analytics:
            </span>

            {/* District Filter */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', fontWeight: 600 }}>District:</span>
              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="input-field"
                style={{ padding: '0.35rem 0.65rem', fontSize: '0.8125rem', width: 'auto' }}
              >
                <option value="ALL">All Districts ({uniqueDistricts.length})</option>
                {uniqueDistricts.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            {/* Pollution Type Filter */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', fontWeight: 600 }}>Type:</span>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="input-field"
                style={{ padding: '0.35rem 0.65rem', fontSize: '0.8125rem', width: 'auto' }}
              >
                <option value="ALL">All Types</option>
                <option value="Air">Air Pollution</option>
                <option value="Noise">Noise Pollution</option>
              </select>
            </div>

            {/* Severity Filter */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', fontWeight: 600 }}>Severity:</span>
              <select
                value={selectedSeverity}
                onChange={(e) => setSelectedSeverity(e.target.value)}
                className="input-field"
                style={{ padding: '0.35rem 0.65rem', fontSize: '0.8125rem', width: 'auto' }}
              >
                <option value="ALL">All Severities</option>
                <option value="High">High Severity</option>
                <option value="Medium">Medium Severity</option>
                <option value="Low">Low Severity</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)' }}>
              Showing <strong>{filteredData.length}</strong> of {dataset.length} cases
            </span>
            {isFiltered && (
              <button
                onClick={resetFilters}
                className="btn btn-secondary"
                style={{ padding: '0.3rem 0.65rem', fontSize: '0.75rem' }}
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Dynamic Non-Repetitive Insights Summary Card */}
      <div className="card" style={{ padding: '1.25rem 1.5rem', marginBottom: '2rem', borderLeft: '4px solid var(--color-primary)', backgroundColor: 'var(--color-bg-warm)', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
          <TrendingUp size={18} color="var(--color-primary)" />
          <h3 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--color-primary)', margin: 0 }}>
            Executive Intelligence &amp; Data Insights
          </h3>
          <span style={{ fontSize: '0.6875rem', backgroundColor: 'var(--color-accent-subtle)', color: 'var(--color-primary)', padding: '2px 8px', borderRadius: '10px', fontWeight: 700 }}>
            AUTO-GENERATED
          </span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', fontSize: '0.8125rem', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
          <div style={{ backgroundColor: '#ffffff', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--color-border)' }}>
            <strong style={{ color: 'var(--color-primary)', display: 'block', marginBottom: '2px' }}>Incident Distribution:</strong>
            Air pollution accounts for <strong>{analytics.airPct}%</strong> ({analytics.airCount} cases) and noise represents <strong>{analytics.noisePct}%</strong> ({analytics.noiseCount} cases) within active filter criteria.
          </div>
          <div style={{ backgroundColor: '#ffffff', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--color-border)' }}>
            <strong style={{ color: '#b91c1c', display: 'block', marginBottom: '2px' }}>Critical Priority Concentration:</strong>
            <strong>{analytics.severityCounts.High}</strong> complaints are designated High Severity, requiring immediate departmental inspection dispatch.
          </div>
          <div style={{ backgroundColor: '#ffffff', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--color-border)' }}>
            <strong style={{ color: 'var(--color-primary)', display: 'block', marginBottom: '2px' }}>Leading Hotspot:</strong>
            Primary district caseload concentration: <strong>{analytics.topDistrict}</strong>.
          </div>
          <div style={{ backgroundColor: '#ffffff', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--color-border)' }}>
            <strong style={{ color: '#15803d', display: 'block', marginBottom: '2px' }}>Resolution Efficiency:</strong>
            <strong>{analytics.statusCounts.Resolved}</strong> cases fully resolved ({analytics.resolvedPct}% overall redressal rate), with <strong>{analytics.statusCounts['In Progress']}</strong> under active field enforcement.
          </div>
        </div>
      </div>

      {/* Interactive Charts Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        
        {/* Chart 1: Air vs Noise Ratio */}
        <div className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase', margin: 0 }}>
              1. Air vs. Noise Ratio
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)' }}>Total: {analytics.total}</span>
          </div>

          <div style={{ display: 'flex', height: '24px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--color-border)' }}>
            <div
              style={{
                width: `${analytics.airPct}%`,
                backgroundColor: '#d97706',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                fontSize: '0.6875rem',
                fontWeight: 700,
                transition: 'width 0.3s ease'
              }}
              title={`Air: ${analytics.airCount} (${analytics.airPct}%)`}
            >
              {analytics.airPct > 10 ? `${analytics.airPct}%` : ''}
            </div>
            <div
              style={{
                width: `${analytics.noisePct}%`,
                backgroundColor: '#2563eb',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                fontSize: '0.6875rem',
                fontWeight: 700,
                transition: 'width 0.3s ease'
              }}
              title={`Noise: ${analytics.noiseCount} (${analytics.noisePct}%)`}
            >
              {analytics.noisePct > 10 ? `${analytics.noisePct}%` : ''}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div style={{ backgroundColor: 'var(--color-air-bg)', padding: '0.75rem', borderRadius: '8px', border: '1px solid #fde68a' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '2px' }}>
                <Wind size={15} color="#d97706" />
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#92400e' }}>Air Pollution</span>
              </div>
              <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#92400e' }}>{analytics.airCount}</span>
              <span style={{ fontSize: '0.6875rem', color: '#92400e', display: 'block' }}>{analytics.airPct}% of volume</span>
            </div>

            <div style={{ backgroundColor: 'var(--color-noise-bg)', padding: '0.75rem', borderRadius: '8px', border: '1px solid #bfdbfe' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '2px' }}>
                <Volume2 size={15} color="#2563eb" />
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#1e40af' }}>Noise Pollution</span>
              </div>
              <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#1e40af' }}>{analytics.noiseCount}</span>
              <span style={{ fontSize: '0.6875rem', color: '#1e40af', display: 'block' }}>{analytics.noisePct}% of volume</span>
            </div>
          </div>
        </div>

        {/* Chart 2: Severity Distribution */}
        <div className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase', margin: 0 }}>
              2. Environmental Severity Split
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)' }}>3 Levels</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '4px' }}>
                <span style={{ color: '#b91c1c', fontWeight: 700 }}>High Severity</span>
                <strong>{analytics.severityCounts.High} ({analytics.total > 0 ? Math.round((analytics.severityCounts.High / analytics.total) * 100) : 0}%)</strong>
              </div>
              <div style={{ width: '100%', height: '10px', backgroundColor: '#fee2e2', borderRadius: '5px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${analytics.total > 0 ? (analytics.severityCounts.High / analytics.total) * 100 : 0}%`, backgroundColor: '#b91c1c' }} />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '4px' }}>
                <span style={{ color: '#d97706', fontWeight: 700 }}>Medium Severity</span>
                <strong>{analytics.severityCounts.Medium} ({analytics.total > 0 ? Math.round((analytics.severityCounts.Medium / analytics.total) * 100) : 0}%)</strong>
              </div>
              <div style={{ width: '100%', height: '10px', backgroundColor: '#fef3c7', borderRadius: '5px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${analytics.total > 0 ? (analytics.severityCounts.Medium / analytics.total) * 100 : 0}%`, backgroundColor: '#d97706' }} />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '4px' }}>
                <span style={{ color: '#15803d', fontWeight: 700 }}>Low Severity</span>
                <strong>{analytics.severityCounts.Low} ({analytics.total > 0 ? Math.round((analytics.severityCounts.Low / analytics.total) * 100) : 0}%)</strong>
              </div>
              <div style={{ width: '100%', height: '10px', backgroundColor: '#dcfce7', borderRadius: '5px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${analytics.total > 0 ? (analytics.severityCounts.Low / analytics.total) * 100 : 0}%`, backgroundColor: '#15803d' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Chart 3: Resolution Lifecycle Performance */}
        <div className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase', margin: 0 }}>
              3. Resolution &amp; Lifecycle Stages
            </h3>
            <span style={{ fontSize: '0.75rem', color: '#15803d', fontWeight: 700 }}>{analytics.resolvedPct}% Redressed</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(95px, 1fr))', gap: '0.5rem', textAlign: 'center' }}>
            <div style={{ backgroundColor: '#f1f5f9', padding: '0.65rem 0.4rem', borderRadius: '6px' }}>
              <span style={{ fontSize: '0.6875rem', color: 'var(--color-text-subtle)', display: 'block' }}>Submitted</span>
              <strong style={{ fontSize: '1.125rem', color: '#475569' }}>{analytics.statusCounts.Submitted}</strong>
            </div>
            <div style={{ backgroundColor: '#fffbeb', padding: '0.65rem 0.4rem', borderRadius: '6px' }}>
              <span style={{ fontSize: '0.6875rem', color: '#92400e', display: 'block' }}>Under Review</span>
              <strong style={{ fontSize: '1.125rem', color: '#d97706' }}>{analytics.statusCounts['Under Review']}</strong>
            </div>
            <div style={{ backgroundColor: '#f0f9ff', padding: '0.65rem 0.4rem', borderRadius: '6px' }}>
              <span style={{ fontSize: '0.6875rem', color: '#0369a1', display: 'block' }}>In Progress</span>
              <strong style={{ fontSize: '1.125rem', color: '#0284c7' }}>{analytics.statusCounts['In Progress']}</strong>
            </div>
            <div style={{ backgroundColor: '#f0fdf4', padding: '0.65rem 0.4rem', borderRadius: '6px' }}>
              <span style={{ fontSize: '0.6875rem', color: '#166534', display: 'block' }}>Resolved</span>
              <strong style={{ fontSize: '1.125rem', color: '#15803d' }}>{analytics.statusCounts.Resolved}</strong>
            </div>
            <div style={{ backgroundColor: '#fef2f2', padding: '0.65rem 0.4rem', borderRadius: '6px' }}>
              <span style={{ fontSize: '0.6875rem', color: '#991b1b', display: 'block' }}>Rejected</span>
              <strong style={{ fontSize: '1.125rem', color: '#b91c1c' }}>{analytics.statusCounts.Rejected}</strong>
            </div>
          </div>
        </div>

        {/* Chart 4: District Caseload Volume */}
        <div className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase', margin: 0 }}>
              4. District Volume Distribution
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)' }}>Top Locations</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '180px', overflowY: 'auto' }}>
            {Object.entries(analytics.districtCounts)
              .sort((a, b) => b[1] - a[1])
              .slice(0, 5)
              .map(([district, count], idx) => {
                const maxCount = Math.max(...Object.values(analytics.districtCounts), 1);
                const pct = Math.round((count / maxCount) * 100);
                return (
                  <div key={idx}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '2px' }}>
                      <span style={{ fontWeight: 600 }}>{district}</span>
                      <span style={{ color: 'var(--color-text-subtle)' }}>{count} cases</span>
                    </div>
                    <div style={{ width: '100%', height: '6px', backgroundColor: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, backgroundColor: 'var(--color-primary)' }} />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Chart 5: Top Reported Pollution Sources */}
        <div className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase', margin: 0 }}>
              5. Top Reported Pollution Sources
            </h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '180px', overflowY: 'auto' }}>
            {Object.entries(analytics.categoryCounts)
              .sort((a, b) => b[1] - a[1])
              .slice(0, 5)
              .map(([category, count], idx) => {
                const maxCount = Math.max(...Object.values(analytics.categoryCounts), 1);
                const pct = Math.round((count / maxCount) * 100);
                return (
                  <div key={idx}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '2px' }}>
                      <span style={{ fontWeight: 600, maxWidth: '240px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {category}
                      </span>
                      <span style={{ color: 'var(--color-text-subtle)' }}>{count}</span>
                    </div>
                    <div style={{ width: '100%', height: '6px', backgroundColor: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, backgroundColor: '#d97706' }} />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Chart 6: Department Workload Distribution */}
        <div className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase', margin: 0 }}>
              6. Department Caseload &amp; Dispatch
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)' }}>Active Bodies</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '180px', overflowY: 'auto' }}>
            {Object.entries(analytics.deptCounts)
              .sort((a, b) => b[1] - a[1])
              .map(([dept, count], idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.35rem' }}>
                  <span style={{ fontWeight: 600, color: 'var(--color-text-main)', maxWidth: '220px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {dept}
                  </span>
                  <span style={{ backgroundColor: 'var(--color-accent-subtle)', color: 'var(--color-primary)', padding: '2px 8px', borderRadius: '10px', fontWeight: 700 }}>
                    {count} assigned
                  </span>
                </div>
              ))}
          </div>
        </div>

      </div>

      {/* Complaint Submission Timing Analysis (Weekday & Time of Day) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
        
        {/* Day of the Week Distribution */}
        <div className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase', margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Clock size={15} /> Complaints by Day of the Week
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)' }}>Weekly Trend</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => {
              const count = analytics.weekdayCounts[day] || 0;
              const maxCount = Math.max(...Object.values(analytics.weekdayCounts), 1);
              const pct = Math.round((count / maxCount) * 100);
              const totalPct = analytics.total > 0 ? Math.round((count / analytics.total) * 100) : 0;

              return (
                <div key={day}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '3px' }}>
                    <span style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>{day}</span>
                    <span style={{ color: 'var(--color-text-subtle)' }}>
                      <strong>{count}</strong> ({totalPct}%)
                    </span>
                  </div>
                  <div style={{ width: '100%', height: '6px', backgroundColor: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, backgroundColor: 'var(--color-primary)' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Time of Day Distribution */}
        <div className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase', margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Clock size={15} /> Complaints by Time of Day
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)' }}>IST (Asia/Kolkata)</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {[
              { key: 'Morning', label: 'Morning (06:00 – 12:00)', color: '#d97706', bg: '#fef3c7' },
              { key: 'Afternoon', label: 'Afternoon (12:00 – 17:00)', color: '#ea580c', bg: '#ffedd5' },
              { key: 'Evening', label: 'Evening (17:00 – 21:00)', color: '#4f46e5', bg: '#ede9fe' },
              { key: 'Night', label: 'Night (21:00 – 06:00)', color: '#334155', bg: '#f1f5f9' }
            ].map(({ key, label, color, bg }) => {
              const count = analytics.timeOfDayCounts[key] || 0;
              const maxCount = Math.max(...Object.values(analytics.timeOfDayCounts), 1);
              const pct = Math.round((count / maxCount) * 100);
              const totalPct = analytics.total > 0 ? Math.round((count / analytics.total) * 100) : 0;

              return (
                <div key={key} style={{ backgroundColor: '#fafaf9', padding: '0.6rem 0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', marginBottom: '4px' }}>
                    <span style={{ fontWeight: 700, color: 'var(--color-text-main)' }}>{label}</span>
                    <span style={{ fontWeight: 800, color }}>
                      {count} <span style={{ fontWeight: 500, color: 'var(--color-text-subtle)' }}>({totalPct}%)</span>
                    </span>
                  </div>
                  <div style={{ width: '100%', height: '6px', backgroundColor: '#e7e5e4', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, backgroundColor: color }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Recent Complaints Table */}
      <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <BarChart3 size={20} color="var(--color-primary)" />
            <h3 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--color-primary)', margin: 0 }}>
              Recent Complaints
            </h3>
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)' }}>
            Showing <strong>{filteredData.length}</strong> complaints
          </span>
        </div>

        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-subtle)' }}>
            Retrieving recent complaints...
          </div>
        ) : filteredData.length === 0 ? (
          <div style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--color-text-secondary)', fontSize: '0.8125rem' }}>
            No complaint records matching active filters.
          </div>
        ) : (
          <div style={{ overflowX: 'auto', border: '1px solid var(--color-border)', borderRadius: '8px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.75rem' }}>
              <thead style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid var(--color-border)' }}>
                <tr>
                  <th style={{ padding: '0.65rem 0.75rem', fontWeight: 700, color: 'var(--color-text-main)' }}>Complaint ID</th>
                  <th style={{ padding: '0.65rem 0.75rem', fontWeight: 700, color: 'var(--color-text-main)' }}>Submitted Timing (IST)</th>
                  <th style={{ padding: '0.65rem 0.75rem', fontWeight: 700, color: 'var(--color-text-main)' }}>Status</th>
                  <th style={{ padding: '0.65rem 0.75rem', fontWeight: 700, color: 'var(--color-text-main)' }}>District</th>
                  <th style={{ padding: '0.65rem 0.75rem', fontWeight: 700, color: 'var(--color-text-main)' }}>Type</th>
                  <th style={{ padding: '0.65rem 0.75rem', fontWeight: 700, color: 'var(--color-text-main)' }}>Source Category</th>
                  <th style={{ padding: '0.65rem 0.75rem', fontWeight: 700, color: 'var(--color-text-main)' }}>Severity</th>
                  <th style={{ padding: '0.65rem 0.75rem', fontWeight: 700, color: 'var(--color-text-main)' }}>Assigned Authority</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.slice(0, 15).map((row, idx) => {
                  const t = formatComplaintDateTime(row.Created_At || row.Created_Date);
                  const b = getTimeOfDayBadgeStyle(t.timeOfDay);

                  return (
                    <tr key={idx} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td style={{ padding: '0.6rem 0.75rem', fontWeight: 700, color: 'var(--color-primary)' }}>
                        #{row.Complaint_ID}
                      </td>
                      <td style={{ padding: '0.6rem 0.75rem' }}>
                        <div style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>
                          {t.dayOfWeek.slice(0, 3)}, {t.dateStr}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                          <span style={{ fontFamily: 'monospace', color: 'var(--color-text-subtle)' }}>{t.timeStr}</span>
                          <span style={{ fontSize: '9px', fontWeight: 700, padding: '1px 5px', borderRadius: '4px', ...b }}>
                            {t.timeOfDay}
                          </span>
                        </div>
                      </td>
                      <td style={{ padding: '0.6rem 0.75rem' }}>{row.Status}</td>
                      <td style={{ padding: '0.6rem 0.75rem', fontWeight: 600 }}>{row.District}</td>
                      <td style={{ padding: '0.6rem 0.75rem' }}>{row.Pollution_Type}</td>
                      <td style={{ padding: '0.6rem 0.75rem', maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {row.Source_Category}
                      </td>
                      <td style={{ padding: '0.6rem 0.75rem' }}>{row.Severity}</td>
                      <td style={{ padding: '0.6rem 0.75rem' }}>{row.Assigned_Department || 'Unassigned'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Integration Guide Banner & External Connectors (Relocated to bottom as required) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
        
        <div className="card" style={{ borderLeft: '4px solid var(--color-primary)', padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <Database size={18} color="var(--color-primary)" />
            <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--color-primary)', margin: 0 }}>
              Direct Analytical Ingestion
            </h3>
          </div>
          <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', lineHeight: 1.5, marginBottom: '0.75rem' }}>
            External Business Intelligence platforms and automated pipelines can query normalized reporting endpoints:
          </p>
          <div style={{ backgroundColor: '#f8fafc', padding: '0.5rem 0.75rem', borderRadius: '6px', fontSize: '0.75rem', fontFamily: 'monospace', color: 'var(--color-text-main)', border: '1px solid var(--color-border)' }}>
            Endpoint: <strong>/api/admin/analytics/powerbi/dataset</strong>
          </div>
        </div>

        <div className="card" style={{ borderLeft: '4px solid #15803d', padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <Layers size={18} color="#15803d" />
            <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--color-primary)', margin: 0 }}>
              Analytical Views
            </h3>
          </div>
          <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', lineHeight: 1.5, marginBottom: '0.75rem' }}>
            Standard SQL analytical views available for reporting:
          </p>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#f8fafc', padding: '0.5rem 0.75rem', borderRadius: '6px', fontSize: '0.75rem', fontFamily: 'monospace', border: '1px solid var(--color-border)' }}>
            <span>vw_complaint_analytics</span>
            <button
              onClick={copySqlSnippet}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              {copiedSql ? <Check size={12} color="#166534" /> : <Copy size={12} />}
              {copiedSql ? 'Copied' : 'Copy Query'}
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}
