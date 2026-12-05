import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Send, MapPin, Clock, CheckCircle2, AlertCircle, ArrowRight, Eye, AlertTriangle } from 'lucide-react';
import { complaintApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import SeverityBadge from '../components/SeverityBadge';
import TypeBadge from '../components/TypeBadge';
import { formatComplaintDateTime, getTimeOfDayBadgeStyle } from '../utils/dateUtils';

export default function CitizenDashboard() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  const fetchComplaints = async () => {
    try {
      const data = await complaintApi.getMyComplaints(statusFilter === 'ALL' ? null : statusFilter);
      setComplaints(data);
    } catch (err) {
      console.error('Failed to load complaints', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, [statusFilter]);

  const total = complaints.length;
  const inProgress = complaints.filter(c => c.status === 'In Progress' || c.status === 'Under Review').length;
  const resolved = complaints.filter(c => c.status === 'Resolved').length;
  const awaitingConfirmation = complaints.filter(c => c.status === 'Resolved' && c.is_confirmed_by_citizen === null);

  const getStepNumber = (status) => {
    switch (status) {
      case 'Submitted': return 1;
      case 'Under Review': return 2;
      case 'In Progress': return 3;
      case 'Resolved': return 4;
      case 'Rejected': return 0;
      default: return 1;
    }
  };

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '3.5rem' }}>
      
      {/* Welcome & Action Header */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '1rem',
        marginBottom: '2rem'
      }}>
        <div>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-accent-dark)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Citizen Dashboard
          </span>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--color-primary)' }}>
            Welcome, {user?.full_name || 'Citizen'}
          </h1>
          <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)' }}>
            Track the investigation progress and resolution verification of your registered grievances.
          </p>
        </div>

        <Link to="/citizen/submit" className="btn btn-primary" style={{ padding: '0.625rem 1.25rem' }}>
          <Send size={16} /> Lodge New Grievance
        </Link>
      </div>

      {/* Resolution Confirmation Action Callout */}
      {awaitingConfirmation.length > 0 && (
        <div style={{
          backgroundColor: '#eff6ff',
          border: '1px solid #bfdbfe',
          borderRadius: '12px',
          padding: '1rem 1.25rem',
          marginBottom: '2rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          flexWrap: 'wrap'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ backgroundColor: '#2563eb', color: '#ffffff', padding: '0.4rem', borderRadius: '50%' }}>
              <CheckCircle2 size={20} />
            </div>
            <div>
              <strong style={{ color: '#1e40af', fontSize: '0.9375rem' }}>Resolution Confirmation Required</strong>
              <p style={{ fontSize: '0.8125rem', color: '#3b82f6', margin: 0 }}>
                You have {awaitingConfirmation.length} complaint(s) marked as Resolved by the authority. Please verify whether the issue has ceased.
              </p>
            </div>
          </div>
          <Link
            to={`/citizen/complaints/${awaitingConfirmation[0].id}`}
            className="btn btn-primary"
            style={{ backgroundColor: '#2563eb', padding: '0.5rem 1rem', fontSize: '0.8125rem' }}
          >
            Review Complaint #{awaitingConfirmation[0].complaint_number}
          </Link>
        </div>
      )}

      {/* KPI Overview Tiles */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem',
        marginBottom: '2rem'
      }} className="animate-fade-in">
        <div className="card interactive-hover" style={{ padding: '1.25rem' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', fontWeight: 600 }}>Total Complaints Filed</span>
          <h3 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--color-primary)', marginTop: '0.25rem' }}>{total}</h3>
        </div>

        <div className="card interactive-hover" style={{ padding: '1.25rem' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', fontWeight: 600 }}>Active Investigations</span>
          <h3 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0284c7', marginTop: '0.25rem' }}>{inProgress}</h3>
        </div>

        <div className="card interactive-hover" style={{ padding: '1.25rem' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', fontWeight: 600 }}>Issues Resolved</span>
          <h3 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#15803d', marginTop: '0.25rem' }}>{resolved}</h3>
        </div>

        <div className="card interactive-hover" style={{ padding: '1.25rem' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', fontWeight: 600 }}>Awaiting Your Confirmation</span>
          <h3 style={{ fontSize: '1.75rem', fontWeight: 800, color: awaitingConfirmation.length > 0 ? '#b91c1c' : 'var(--color-text-subtle)', marginTop: '0.25rem' }}>
            {awaitingConfirmation.length}
          </h3>
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {['ALL', 'Submitted', 'Under Review', 'In Progress', 'Resolved', 'Rejected'].map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`btn ${statusFilter === status ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.4rem 0.85rem', fontSize: '0.8125rem' }}
          >
            {status === 'ALL' ? 'All Grievances' : status}
          </button>
        ))}
      </div>

      {/* Complaints List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--color-text-subtle)' }}>
          Loading your complaints ledger...
        </div>
      ) : complaints.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem 1.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: 'var(--color-bg-cream)', padding: '1rem', borderRadius: '50%' }}>
            <Send size={32} color="var(--color-primary)" />
          </div>
          <div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--color-primary)' }}>No Complaints Found</h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', marginTop: '0.25rem' }}>
              {statusFilter === 'ALL' ? 'You have not submitted any pollution complaints yet.' : `No complaints with status '${statusFilter}'.`}
            </p>
          </div>
          <Link to="/citizen/submit" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
            Lodge Your First Complaint
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {complaints.map((c) => {
            const step = getStepNumber(c.status);
            const timeInfo = formatComplaintDateTime(c.created_at);
            const timeBadge = getTimeOfDayBadgeStyle(timeInfo.timeOfDay);

            return (
              <div key={c.id} className="card" style={{ padding: '1.5rem' }}>
                
                {/* Header row */}
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '0.75rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.75rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                      <span style={{ fontSize: '0.8125rem', fontWeight: 800, color: 'var(--color-primary)' }}>
                        #{c.complaint_number}
                      </span>
                      <StatusBadge status={c.status} />
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.4rem' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={12} /> Filed: {timeInfo.dayOfWeek.slice(0, 3)}, {timeInfo.dateStr} at {timeInfo.timeStr} (IST)
                      </span>
                      <span style={{ fontSize: '9px', fontWeight: 700, padding: '1px 5px', borderRadius: '4px', ...timeBadge }}>
                        {timeInfo.timeOfDay}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {c.ml_prediction && (
                      <TypeBadge type={c.ml_prediction.predicted_type} />
                    )}
                  </div>
                </div>

                {/* Description & Location */}
                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8125rem', color: 'var(--color-primary-light)', fontWeight: 600, marginBottom: '0.35rem' }}>
                    <MapPin size={14} /> {c.address}, {c.district}
                  </div>
                  <p style={{ fontSize: '0.875rem', color: 'var(--color-text-main)', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {c.description}
                  </p>
                </div>

                {/* Assigned Department Callout */}
                {c.assigned_department && (
                  <div style={{ backgroundColor: 'var(--color-bg-cream)', padding: '0.5rem 0.75rem', borderRadius: '8px', fontSize: '0.75rem', marginBottom: '1rem', border: '1px solid var(--color-border)' }}>
                    Assigned Authority: <strong>{c.assigned_department.name}</strong>
                  </div>
                )}

                {/* 4-Step Progress Tracker */}
                {c.status !== 'Rejected' && (
                  <div style={{ marginBottom: '1.25rem', borderTop: '1px solid var(--color-border)', paddingTop: '0.75rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.6875rem', fontWeight: 700, color: 'var(--color-text-subtle)', marginBottom: '0.35rem' }}>
                      <span style={{ color: step >= 1 ? 'var(--color-primary)' : 'inherit' }}>1. Received</span>
                      <span style={{ color: step >= 2 ? 'var(--color-primary)' : 'inherit' }}>2. Analyzed</span>
                      <span style={{ color: step >= 3 ? 'var(--color-primary)' : 'inherit' }}>3. Field Action</span>
                      <span style={{ color: step >= 4 ? '#15803d' : 'inherit' }}>4. Resolved</span>
                    </div>
                    <div style={{ width: '100%', height: '6px', backgroundColor: 'var(--color-border)', borderRadius: '9999px', overflow: 'hidden' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${(step / 4) * 100}%`,
                          backgroundColor: step === 4 ? '#15803d' : 'var(--color-accent)',
                          transition: 'width 0.4s ease'
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Footer link to full tracking */}
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Link
                    to={`/citizen/complaints/${c.id}`}
                    className="btn btn-secondary"
                    style={{ padding: '0.45rem 1rem', fontSize: '0.8125rem' }}
                  >
                    <Eye size={14} /> Track Status →
                  </Link>
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
