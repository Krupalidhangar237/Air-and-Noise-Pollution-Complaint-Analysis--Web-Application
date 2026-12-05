import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Layers, Search, Filter, AlertTriangle, ArrowRight,
  RefreshCw, CheckCircle, Clock, ChevronLeft, ChevronRight, Eye,
  X, MapPin, Calendar, CheckCircle2, AlertCircle, ExternalLink, Send
} from 'lucide-react';
import { adminApi } from '../api/client';
import StatusBadge from '../components/StatusBadge';
import SeverityBadge from '../components/SeverityBadge';
import TypeBadge from '../components/TypeBadge';
import { formatComplaintDateTime, getTimeOfDayBadgeStyle } from '../utils/dateUtils';

export default function AdminComplaintsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [complaints, setComplaints] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Investigation Modal State
  const [activeComplaint, setActiveComplaint] = useState(null);
  const [modalStatus, setModalStatus] = useState('');
  const [modalComments, setModalComments] = useState('');
  const [modalRejectionReason, setModalRejectionReason] = useState('');
  const [modalSubmitting, setModalSubmitting] = useState(false);
  const [modalSuccess, setModalSuccess] = useState('');
  const [modalError, setModalError] = useState('');

  // Filters
  const page = parseInt(searchParams.get('page') || '1', 10);
  const status = searchParams.get('status') || '';
  const district = searchParams.get('district') || '';
  const pollution_type = searchParams.get('pollution_type') || '';
  const severity = searchParams.get('severity') || '';
  const requires_review = searchParams.get('requires_review') || '';
  const is_duplicate = searchParams.get('is_duplicate') || '';

  const [localDistrict, setLocalDistrict] = useState(district);

  const parseUncertaintyReasons = (prediction) => {
    if (!prediction?.uncertainty_reasons) return [];
    try {
      const parsed = typeof prediction.uncertainty_reasons === 'string'
        ? JSON.parse(prediction.uncertainty_reasons)
        : prediction.uncertainty_reasons;
      return Array.isArray(parsed) ? parsed : [String(parsed)];
    } catch {
      return [String(prediction.uncertainty_reasons)];
    }
  };

  const handleOpenInvestigate = (c) => {
    setActiveComplaint(c);
    setModalStatus(c.status || 'Submitted');
    setModalComments('');
    setModalRejectionReason(c.rejection_reason || '');
    setModalSuccess('');
    setModalError('');
  };

  const handleCloseModal = () => {
    setActiveComplaint(null);
    setModalSuccess('');
    setModalError('');
  };

  const handleModalStatusSubmit = async (e) => {
    e.preventDefault();
    if (modalStatus === 'Rejected' && !modalRejectionReason.trim()) {
      setModalError('Rejection reason is strictly mandatory when rejecting a citizen complaint.');
      return;
    }

    setModalSubmitting(true);
    setModalError('');
    setModalSuccess('');

    try {
      await adminApi.updateStatus(activeComplaint.id, modalStatus, modalComments, modalRejectionReason);
      setModalSuccess(`Status successfully updated to "${modalStatus}". Citizen has been notified.`);

      // Optimistically update complaint in local list so UI reflects immediately
      setComplaints((prev) =>
        prev.map((item) =>
          item.id === activeComplaint.id
            ? {
                ...item,
                status: modalStatus,
                rejection_reason: modalStatus === 'Rejected' ? modalRejectionReason : null
              }
            : item
        )
      );
      setActiveComplaint((prev) =>
        prev
          ? {
              ...prev,
              status: modalStatus,
              rejection_reason: modalStatus === 'Rejected' ? modalRejectionReason : null
            }
          : null
      );

      // Re-fetch to synchronize ledger totals
      fetchComplaints();
    } catch (err) {
      setModalError(err.message || 'Failed to update complaint status.');
    } finally {
      setModalSubmitting(false);
    }
  };

  const fetchComplaints = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page,
        limit: 12,
        status: status || undefined,
        district: district || undefined,
        pollution_type: pollution_type || undefined,
        severity: severity || undefined,
        requires_review: requires_review !== '' ? requires_review === 'true' : undefined,
        is_duplicate: is_duplicate !== '' ? is_duplicate === 'true' : undefined
      };

      const res = await adminApi.getComplaints(params);
      setComplaints(res.items || []);
      setTotal(res.total || 0);
      setTotalPages(res.total_pages || 1);
    } catch (err) {
      setError(err.message || 'Failed to load complaints.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, [page, status, district, pollution_type, severity, requires_review, is_duplicate]);

  const updateFilter = (key, val) => {
    const newParams = new URLSearchParams(searchParams);
    if (val) {
      newParams.set(key, val);
    } else {
      newParams.delete(key);
    }
    newParams.set('page', '1');
    setSearchParams(newParams);
  };

  const handleDistrictSearch = (e) => {
    e.preventDefault();
    updateFilter('district', localDistrict.trim());
  };

  const clearFilters = () => {
    setLocalDistrict('');
    setSearchParams({});
  };

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '3.5rem' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--color-primary)', textTransform: 'uppercase' }}>
              Command Center Ledger
            </span>
            <span style={{ fontSize: '0.6875rem', backgroundColor: '#dcfce7', color: '#166534', fontWeight: 700, padding: '2px 8px', borderRadius: '9999px' }}>
              {total} TOTAL CASES
            </span>
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--color-primary)' }}>
            Complaints Ledger
          </h1>
          <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)' }}>
            View and manage complaints, assign departments, and update grievance status.
          </p>
        </div>

        <button onClick={fetchComplaints} className="btn btn-secondary" style={{ padding: '0.5rem 0.85rem' }}>
          <RefreshCw size={14} /> Refresh Ledger
        </button>
      </div>

      {/* Filter Toolbar Card */}
      <div className="card" style={{ padding: '1.25rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <Filter size={16} color="var(--color-primary)" />
          <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-primary)', margin: 0 }}>
            Search &amp; Filters
          </h3>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', alignItems: 'end' }}>
          
          {/* Status Filter */}
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-subtle)', marginBottom: '4px' }}>
              Status
            </label>
            <select
              value={status}
              onChange={(e) => updateFilter('status', e.target.value)}
              className="input-field"
              style={{ fontSize: '0.8125rem', padding: '0.5rem' }}
            >
              <option value="">All Statuses</option>
              <option value="Submitted">Submitted (New)</option>
              <option value="Under Review">Under Review</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          {/* Pollution Type */}
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-subtle)', marginBottom: '4px' }}>
              Pollution Type
            </label>
            <select
              value={pollution_type}
              onChange={(e) => updateFilter('pollution_type', e.target.value)}
              className="input-field"
              style={{ fontSize: '0.8125rem', padding: '0.5rem' }}
            >
              <option value="">Air &amp; Noise</option>
              <option value="Air">Air Pollution Only</option>
              <option value="Noise">Noise Pollution Only</option>
            </select>
          </div>

          {/* Severity */}
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-subtle)', marginBottom: '4px' }}>
              Severity
            </label>
            <select
              value={severity}
              onChange={(e) => updateFilter('severity', e.target.value)}
              className="input-field"
              style={{ fontSize: '0.8125rem', padding: '0.5rem' }}
            >
              <option value="">All Severities</option>
              <option value="High">High Severity</option>
              <option value="Medium">Medium Severity</option>
              <option value="Low">Low Severity</option>
            </select>
          </div>

          {/* Review Queue Filter */}
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-subtle)', marginBottom: '4px' }}>
              Review Status
            </label>
            <select
              value={requires_review}
              onChange={(e) => updateFilter('requires_review', e.target.value)}
              className="input-field"
              style={{ fontSize: '0.8125rem', padding: '0.5rem' }}
            >
              <option value="">All Complaints</option>
              <option value="true">Needs Review</option>
              <option value="false">Standard</option>
            </select>
          </div>

          {/* Duplicate Case Filter */}
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-subtle)', marginBottom: '4px' }}>
              Duplicate Spatial Cluster
            </label>
            <select
              value={is_duplicate}
              onChange={(e) => updateFilter('is_duplicate', e.target.value)}
              className="input-field"
              style={{ fontSize: '0.8125rem', padding: '0.5rem' }}
            >
              <option value="">All Ingestions</option>
              <option value="true">Cluster Duplicates Only</option>
              <option value="false">Unique Complaints Only</option>
            </select>
          </div>

          {/* District Search input */}
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-subtle)', marginBottom: '4px' }}>
              Search District
            </label>
            <form onSubmit={handleDistrictSearch} style={{ display: 'flex', gap: '4px' }}>
              <input
                type="text"
                placeholder="e.g. Pune, Mumbai..."
                value={localDistrict}
                onChange={(e) => setLocalDistrict(e.target.value)}
                className="input-field"
                style={{ fontSize: '0.8125rem', padding: '0.5rem' }}
              />
              <button type="submit" className="btn btn-secondary" style={{ padding: '0.5rem 0.75rem' }}>
                <Search size={14} />
              </button>
            </form>
          </div>

        </div>

        {/* Clear Filters Button */}
        {(status || district || pollution_type || severity || requires_review || is_duplicate) && (
          <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
            <button
              onClick={clearFilters}
              style={{ fontSize: '0.75rem', color: '#b91c1c', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}
            >
              Clear all active filters
            </button>
          </div>
        )}
      </div>

      {/* Complaints Table */}
      {error && (
        <div style={{ backgroundColor: '#fee2e2', border: '1px solid #f87171', color: '#b91c1c', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.8125rem' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-subtle)' }}>
          Retrieving grievance ledger records...
        </div>
      ) : complaints.length === 0 ? (
        <div className="card" style={{ padding: '3.5rem', textAlign: 'center' }}>
          <Layers size={36} color="var(--color-text-subtle)" style={{ margin: '0 auto 1rem', display: 'block' }} />
          <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '0.5rem' }}>
            No Matching Complaints Found
          </h3>
          <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', maxWidth: '420px', margin: '0 auto 1.5rem' }}>
            There are no complaint records matching your current filter configuration. Try adjusting or clearing your filters.
          </p>
          <button onClick={clearFilters} className="btn btn-secondary" style={{ margin: '0 auto' }}>
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.8125rem' }}>
              <thead style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid var(--color-border)' }}>
                <tr>
                  <th style={{ padding: '0.875rem 1rem', fontWeight: 700, color: 'var(--color-text-main)' }}>Reference #</th>
                  <th style={{ padding: '0.875rem 1rem', fontWeight: 700, color: 'var(--color-text-main)' }}>District / Area</th>
                  <th style={{ padding: '0.875rem 1rem', fontWeight: 700, color: 'var(--color-text-main)' }}>Type &amp; Category</th>
                  <th style={{ padding: '0.875rem 1rem', fontWeight: 700, color: 'var(--color-text-main)' }}>Severity</th>
                  <th style={{ padding: '0.875rem 1rem', fontWeight: 700, color: 'var(--color-text-main)' }}>Status &amp; Department</th>
                  <th style={{ padding: '0.875rem 1rem', fontWeight: 700, color: 'var(--color-text-main)', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c) => {
                  const pred = c.ml_prediction || c.prediction;
                  const timeInfo = formatComplaintDateTime(c.created_at);
                  const timeBadge = getTimeOfDayBadgeStyle(timeInfo.timeOfDay);

                  return (
                    <tr
                      key={c.id}
                      style={{
                        borderBottom: '1px solid var(--color-border)',
                        backgroundColor: pred?.requires_manual_review ? '#fffbeb' : c.is_duplicate_flag ? '#f8fafc' : '#ffffff',
                        transition: 'background-color 0.15s ease'
                      }}
                    >
                      {/* Reference # & Time Analysis */}
                      <td style={{ padding: '0.875rem 1rem', verticalAlign: 'middle' }}>
                        <div style={{ fontWeight: 800, color: 'var(--color-primary)' }}>
                          #{c.complaint_number}
                        </div>
                        <div style={{ fontSize: '0.6875rem', color: 'var(--color-text-subtle)', marginTop: '2px' }}>
                          {timeInfo.dateStr} ({timeInfo.dayOfWeek.slice(0, 3)})
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '3px' }}>
                          <span style={{ fontSize: '0.6875rem', color: 'var(--color-text-main)', fontFamily: 'monospace' }}>
                            {timeInfo.timeStr}
                          </span>
                          <span style={{
                            fontSize: '9px',
                            fontWeight: 700,
                            padding: '1px 5px',
                            borderRadius: '4px',
                            ...timeBadge
                          }}>
                            {timeInfo.timeOfDay}
                          </span>
                        </div>
                      </td>

                      {/* District */}
                      <td style={{ padding: '0.875rem 1rem', verticalAlign: 'middle' }}>
                        <div style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>
                          {c.district}
                        </div>
                        <div style={{ fontSize: '0.6875rem', color: 'var(--color-text-subtle)' }}>
                          {c.city || 'Jurisdiction'}
                        </div>
                      </td>

                      {/* Type & Category */}
                      <td style={{ padding: '0.875rem 1rem', verticalAlign: 'middle' }}>
                        <div style={{ marginBottom: '4px' }}>
                          <TypeBadge type={pred?.predicted_type || 'Air'} />
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-main)', maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {pred?.predicted_category || 'Environmental Source'}
                        </div>
                      </td>

                      {/* Severity */}
                      <td style={{ padding: '0.875rem 1rem', verticalAlign: 'middle' }}>
                        <SeverityBadge severity={pred?.predicted_severity || 'Medium'} />
                        {c.priority_override && (
                          <div style={{ fontSize: '0.6875rem', color: '#b91c1c', fontWeight: 700, marginTop: '2px' }}>
                            Priority: {c.priority_override}
                          </div>
                        )}
                      </td>

                      {/* Status & Department */}
                      <td style={{ padding: '0.875rem 1rem', verticalAlign: 'middle' }}>
                        <StatusBadge status={c.status} />
                        {c.assigned_department && (
                          <div style={{ fontSize: '0.6875rem', color: 'var(--color-text-subtle)', marginTop: '2px' }}>
                            {c.assigned_department.name}
                          </div>
                        )}
                        {pred?.requires_manual_review && (() => {
                          const reasons = parseUncertaintyReasons(pred);
                          const tooltip = reasons.length > 0 ? reasons.join('; ') : 'Classification confidence below verification threshold (<65%)';
                          return (
                            <div
                              title={tooltip}
                              style={{
                                fontSize: '0.6875rem',
                                color: '#92400e',
                                backgroundColor: '#fef3c7',
                                border: '1px solid #fde68a',
                                borderRadius: '4px',
                                padding: '1px 6px',
                                marginTop: '4px',
                                fontWeight: 600,
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '3px',
                                cursor: 'help'
                              }}
                            >
                              <AlertTriangle size={10} color="#92400e" /> Review Flagged
                            </div>
                          );
                        })()}
                      </td>

                      {/* Action */}
                      <td style={{ padding: '0.875rem 1rem', verticalAlign: 'middle', textAlign: 'right' }}>
                        <button
                          type="button"
                          onClick={() => handleOpenInvestigate(c)}
                          className="btn btn-primary"
                          style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}
                        >
                          <Eye size={12} /> Investigate
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', borderTop: '1px solid var(--color-border)', backgroundColor: '#fcfbf7' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
              Showing Page <strong>{page}</strong> of <strong>{totalPages}</strong> ({total} total records)
            </span>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                disabled={page <= 1}
                onClick={() => updateFilter('page', (page - 1).toString())}
                className="btn btn-secondary"
                style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem', opacity: page <= 1 ? 0.5 : 1 }}
              >
                <ChevronLeft size={14} /> Previous
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => updateFilter('page', (page + 1).toString())}
                className="btn btn-secondary"
                style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem', opacity: page >= totalPages ? 0.5 : 1 }}
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Investigation Modal */}
      {activeComplaint && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.65)',
          backdropFilter: 'blur(3px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '1rem'
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            maxWidth: '650px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2), 0 10px 10px -5px rgba(0, 0, 0, 0.1)',
            padding: '1.75rem'
          }}>
            
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--color-border)', paddingBottom: '1rem', marginBottom: '1.25rem' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '4px' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--color-primary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Complaint Investigation
                  </span>
                  <StatusBadge status={activeComplaint.status} />
                </div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--color-primary)', margin: 0 }}>
                  #{activeComplaint.complaint_number}
                </h2>
              </div>
              <button
                onClick={handleCloseModal}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: 'var(--color-text-subtle)' }}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            {/* Success & Error Banners */}
            {modalSuccess && (
              <div style={{
                backgroundColor: '#ecfdf5',
                border: '1px solid #a7f3d0',
                color: '#065f46',
                padding: '0.75rem 1rem',
                borderRadius: '8px',
                marginBottom: '1rem',
                fontSize: '0.8125rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <CheckCircle2 size={16} />
                <span>{modalSuccess}</span>
              </div>
            )}

            {modalError && (
              <div style={{
                backgroundColor: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#991b1b',
                padding: '0.75rem 1rem',
                borderRadius: '8px',
                marginBottom: '1rem',
                fontSize: '0.8125rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <AlertCircle size={16} />
                <span>{modalError}</span>
              </div>
            )}

            {/* Uncertainty / Review Flag Callout */}
            {(() => {
              const activePred = activeComplaint.ml_prediction || activeComplaint.prediction;
              const modalReasons = parseUncertaintyReasons(activePred);
              if (!activePred?.requires_manual_review) return null;
              return (
                <div style={{
                  backgroundColor: '#fffbeb',
                  border: '1px solid #fde68a',
                  borderRadius: '8px',
                  padding: '0.85rem 1rem',
                  marginBottom: '1rem',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px'
                }}>
                  <AlertTriangle size={18} color="#b45309" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#92400e', marginBottom: '2px' }}>
                      Administrative Review Flagged
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#78350f', lineHeight: 1.4 }}>
                      {modalReasons.length > 0 ? (
                        <ul style={{ margin: '3px 0 0 0', paddingLeft: '1.1rem' }}>
                          {modalReasons.map((r, i) => (
                            <li key={i}>{r}</li>
                          ))}
                        </ul>
                      ) : (
                        'Prediction confidence fell below statutory verification threshold (<65%).'
                      )}
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Complaint Overview Card */}
            <div style={{ backgroundColor: '#f8fafc', border: '1px solid var(--color-border)', borderRadius: '8px', padding: '1rem', marginBottom: '1.25rem' }}>
              
              <div style={{ marginBottom: '0.75rem' }}>
                <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'var(--color-text-subtle)', textTransform: 'uppercase' }}>Description</span>
                <p style={{ fontSize: '0.875rem', color: 'var(--color-text-main)', margin: '4px 0 0', lineHeight: 1.5 }}>
                  {activeComplaint.description}
                </p>
              </div>

              {/* Grid with Location & Time Analysis */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem', borderTop: '1px solid var(--color-border)', paddingTop: '0.75rem' }}>
                
                {/* Location */}
                <div>
                  <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'var(--color-text-subtle)', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <MapPin size={12} /> Location
                  </span>
                  <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--color-text-main)', marginTop: '2px' }}>
                    {activeComplaint.district}, {activeComplaint.city}
                  </div>
                  <div style={{ fontSize: '0.6875rem', color: 'var(--color-text-subtle)' }}>
                    {activeComplaint.address}
                  </div>
                </div>

                {/* Submission Time Analysis */}
                <div>
                  <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'var(--color-text-subtle)', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Clock size={12} /> Submission Timing
                  </span>
                  {(() => {
                    const t = formatComplaintDateTime(activeComplaint.created_at);
                    const b = getTimeOfDayBadgeStyle(t.timeOfDay);
                    return (
                      <div style={{ marginTop: '2px' }}>
                        <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--color-text-main)' }}>
                          {t.dayOfWeek}, {t.dateStr}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                          <span style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: 'var(--color-text-subtle)' }}>
                            {t.timeStr} (IST)
                          </span>
                          <span style={{ fontSize: '9px', fontWeight: 700, padding: '1px 6px', borderRadius: '4px', ...b }}>
                            {t.timeOfDay}
                          </span>
                        </div>
                      </div>
                    );
                  })()}
                </div>

              </div>

              {/* Classification Preview & Dossier Link */}
              {(() => {
                const activePred = activeComplaint.ml_prediction || activeComplaint.prediction;
                return (
                  <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '0.75rem', marginTop: '0.75rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.75rem', marginBottom: '0.5rem' }}>
                      <div>
                        <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'var(--color-text-subtle)', textTransform: 'uppercase' }}>Type</span>
                        <div style={{ marginTop: '2px' }}><TypeBadge type={activePred?.predicted_type || 'Air'} /></div>
                      </div>
                      <div>
                        <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'var(--color-text-subtle)', textTransform: 'uppercase' }}>Source Category</span>
                        <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-main)', marginTop: '2px' }}>
                          {activePred?.predicted_category || 'Environmental Source'}
                        </div>
                      </div>
                      <div>
                        <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'var(--color-text-subtle)', textTransform: 'uppercase' }}>Severity</span>
                        <div style={{ marginTop: '2px' }}><SeverityBadge severity={activePred?.predicted_severity || 'Medium'} /></div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', marginTop: '0.5rem' }}>
                      <Link
                        to={`/admin/complaints/${activeComplaint.id}`}
                        style={{ fontSize: '0.75rem', color: 'var(--color-primary)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px', textDecoration: 'none' }}
                      >
                        Open Full Investigation Dossier <ExternalLink size={12} />
                      </Link>
                    </div>
                  </div>
                );
              })()}

            </div>

            {/* Status Update Form */}
            <form onSubmit={handleModalStatusSubmit}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-text-main)', marginBottom: '4px' }}>
                  Update Complaint Status *
                </label>
                <select
                  value={modalStatus}
                  onChange={(e) => setModalStatus(e.target.value)}
                  className="input-field"
                  style={{ fontSize: '0.875rem', padding: '0.55rem' }}
                >
                  <option value="Submitted">Submitted (New)</option>
                  <option value="Under Review">Under Review</option>
                  <option value="In Progress">In Progress (Field Action)</option>
                  <option value="Resolved">Resolved (Action Completed)</option>
                  <option value="Rejected">Rejected (Non-actionable)</option>
                </select>
              </div>

              {/* Conditional Mandatory Rejection Reason */}
              {modalStatus === 'Rejected' && (
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#b91c1c', marginBottom: '4px' }}>
                    Mandatory Rejection Reason *
                  </label>
                  <textarea
                    rows={3}
                    placeholder="State the clear, legal grounds for rejection (e.g., private dispute without environmental violation, duplicate submission, out of jurisdiction)..."
                    value={modalRejectionReason}
                    onChange={(e) => setModalRejectionReason(e.target.value)}
                    className="input-field"
                    style={{ fontSize: '0.8125rem', borderColor: '#f87171' }}
                    required
                  />
                </div>
              )}

              {/* Optional Comments for non-rejected updates */}
              {modalStatus !== 'Rejected' && (
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-subtle)', marginBottom: '4px' }}>
                    Status Update Notes / Action Taken (Sent to Citizen)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Optional notes regarding the inspection or field dispatch..."
                    value={modalComments}
                    onChange={(e) => setModalComments(e.target.value)}
                    className="input-field"
                    style={{ fontSize: '0.8125rem' }}
                  />
                </div>
              )}

              {/* Buttons */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--color-border)' }}>
                <Link
                  to={`/admin/complaints/${activeComplaint.id}`}
                  style={{ fontSize: '0.8125rem', color: 'var(--color-primary)', fontWeight: 600, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                >
                  Full Investigation Details <ExternalLink size={13} />
                </Link>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="btn btn-secondary"
                    style={{ padding: '0.5rem 0.85rem', fontSize: '0.8125rem' }}
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={modalSubmitting}
                    className="btn btn-primary"
                    style={{ padding: '0.5rem 1rem', fontSize: '0.8125rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                  >
                    <Send size={13} />
                    {modalSubmitting ? 'Updating...' : 'Save & Update Status'}
                  </button>
                </div>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
