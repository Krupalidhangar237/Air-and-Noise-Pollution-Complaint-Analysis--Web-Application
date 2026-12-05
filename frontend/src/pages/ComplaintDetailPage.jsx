import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Shield, Clock, MapPin, Building2, CheckCircle2, AlertCircle, RefreshCw, MessageSquare, BookOpen, AlertTriangle, ArrowLeft } from 'lucide-react';
import { complaintApi } from '../api/client';
import MaharashtraMap from '../components/MaharashtraMap';
import StatusBadge from '../components/StatusBadge';
import SeverityBadge from '../components/SeverityBadge';
import TypeBadge from '../components/TypeBadge';
import { formatComplaintDateTime, getTimeOfDayBadgeStyle, formatDateTime } from '../utils/dateUtils';

export default function ComplaintDetailPage() {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modals
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmStatus, setConfirmStatus] = useState(true); // true = confirmed, false = disputed
  const [resolutionFeedback, setResolutionFeedback] = useState('');
  const [confirmLoading, setConfirmLoading] = useState(false);

  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedbackCategory, setFeedbackCategory] = useState('');
  const [feedbackComments, setFeedbackComments] = useState('');
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedbackSuccess, setFeedbackSuccess] = useState('');

  const fetchDetail = async () => {
    try {
      const data = await complaintApi.getDetail(id);
      setComplaint(data);
    } catch (err) {
      setError(err.message || 'Failed to load complaint details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const handleResolutionSubmit = async (e) => {
    e.preventDefault();
    setConfirmLoading(true);
    try {
      await complaintApi.confirmResolution(id, confirmStatus, resolutionFeedback);
      setShowConfirmModal(false);
      fetchDetail();
    } catch (err) {
      alert(err.message || 'Error updating resolution status');
    } finally {
      setConfirmLoading(false);
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    setFeedbackLoading(true);
    try {
      await complaintApi.submitFeedback(id, {
        suggested_category: feedbackCategory || undefined,
        comments: feedbackComments
      });
      setFeedbackSuccess('Thank you! Your classification feedback has been submitted to environmental administrators.');
      setTimeout(() => {
        setShowFeedbackModal(false);
        setFeedbackSuccess('');
      }, 2000);
    } catch (err) {
      alert(err.message || 'Failed to submit feedback');
    } finally {
      setFeedbackLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ paddingTop: '3rem', textAlign: 'center', color: 'var(--color-text-subtle)' }}>
        Loading complaint details...
      </div>
    );
  }

  if (error || !complaint) {
    return (
      <div className="container" style={{ paddingTop: '3rem', maxWidth: '600px' }}>
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <AlertCircle size={32} color="#dc2626" style={{ margin: '0 auto 0.75rem auto' }} />
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--color-primary)' }}>Access Restricted</h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginTop: '0.25rem' }}>
            {error || 'This complaint could not be found or you do not have permission to view it.'}
          </p>
          <Link to="/citizen/dashboard" className="btn btn-primary" style={{ marginTop: '1.25rem' }}>
            <ArrowLeft size={16} /> Return to My Complaints
          </Link>
        </div>
      </div>
    );
  }

  const isResolved = complaint.status === 'Resolved';
  const isRejected = complaint.status === 'Rejected';
  const timeInfo = formatComplaintDateTime(complaint.created_at);
  const timeBadge = getTimeOfDayBadgeStyle(timeInfo.timeOfDay);

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '3.5rem', maxWidth: '980px' }}>
      
      {/* Top back navigation */}
      <div style={{ marginBottom: '1.25rem' }}>
        <Link to="/citizen/dashboard" style={{ fontSize: '0.8125rem', color: 'var(--color-primary)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
          <ArrowLeft size={14} /> Back to My Complaints
        </Link>
      </div>

      {/* Main Grievance Header Card */}
      <div className="card" style={{ marginBottom: '1.5rem', padding: '1.75rem' }}>
        
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '1rem', marginBottom: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
              <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--color-primary)' }}>
                #{complaint.complaint_number}
              </span>
              <StatusBadge status={complaint.status} />
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <Clock size={12} /> Filed on: <strong>{timeInfo.dayOfWeek}, {timeInfo.dateStr} at {timeInfo.timeStr} (IST)</strong>
              </span>
              <span style={{ fontSize: '9px', fontWeight: 700, padding: '1px 6px', borderRadius: '4px', ...timeBadge }}>
                {timeInfo.timeOfDay}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {complaint.ml_prediction && (
              <>
                <TypeBadge type={complaint.ml_prediction.predicted_type} />
                <SeverityBadge severity={complaint.ml_prediction.predicted_severity} />
              </>
            )}
          </div>
        </div>

        {/* Rejection Banner */}
        {isRejected && (
          <div style={{
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#991b1b',
            padding: '1rem',
            borderRadius: '10px',
            marginBottom: '1.25rem',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.75rem'
          }}>
            <AlertCircle size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong style={{ fontSize: '0.875rem' }}>Complaint Rejected by Administrator</strong>
              <p style={{ fontSize: '0.8125rem', marginTop: '0.25rem', lineHeight: 1.5 }}>
                Reason: {complaint.rejection_reason || 'Insufficient evidence or outside statutory mandate.'}
              </p>
            </div>
          </div>
        )}

        {/* Resolution Confirmation Banner */}
        {isResolved && (
          <div style={{
            backgroundColor: complaint.is_confirmed_by_citizen === true ? '#f0fdf4' : '#eff6ff',
            border: `1px solid ${complaint.is_confirmed_by_citizen === true ? '#bbf7d0' : '#bfdbfe'}`,
            padding: '1rem',
            borderRadius: '10px',
            marginBottom: '1.25rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <CheckCircle2 size={24} color={complaint.is_confirmed_by_citizen === true ? '#166534' : '#1e40af'} />
              <div>
                <strong style={{ fontSize: '0.875rem', color: complaint.is_confirmed_by_citizen === true ? '#166534' : '#1e40af' }}>
                  {complaint.is_confirmed_by_citizen === true ? 'Resolution Verified by Citizen' : 'Authority Marked this Case Resolved'}
                </strong>
                <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', margin: 0 }}>
                  {complaint.is_confirmed_by_citizen === true
                    ? 'You confirmed this environmental issue has stopped.'
                    : 'Please verify whether the pollution issue has actually ceased in your locality.'}
                </p>
              </div>
            </div>

            {complaint.is_confirmed_by_citizen === null && (
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  onClick={() => { setConfirmStatus(true); setShowConfirmModal(true); }}
                  className="btn btn-primary"
                  style={{ backgroundColor: '#15803d', padding: '0.45rem 0.85rem', fontSize: '0.8125rem' }}
                >
                  Confirm Resolved
                </button>
                <button
                  onClick={() => { setConfirmStatus(false); setShowConfirmModal(true); }}
                  className="btn btn-secondary"
                  style={{ color: '#b91c1c', borderColor: '#fca5a5', padding: '0.45rem 0.85rem', fontSize: '0.8125rem' }}
                >
                  Report Issue Continues
                </button>
              </div>
            )}
          </div>
        )}

        {/* Description & Address */}
        <div style={{ marginBottom: '1.25rem' }}>
          <h4 style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-text-subtle)', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
            Complaint Description
          </h4>
          <p style={{ fontSize: '0.9375rem', color: 'var(--color-text-main)', lineHeight: 1.6, backgroundColor: 'var(--color-bg-warm)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--color-border)' }}>
            {complaint.description}
          </p>
        </div>

        {/* Clean Category Display */}
        {complaint.ml_prediction?.predicted_category && (
          <div style={{
            backgroundColor: 'var(--color-bg-cream)',
            border: '1px solid var(--color-border)',
            borderRadius: '10px',
            padding: '0.75rem 1rem',
            marginBottom: '1.25rem',
            fontSize: '0.8125rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <span style={{ color: 'var(--color-text-subtle)', fontWeight: 600 }}>Category:</span>
            <strong style={{ color: 'var(--color-text-main)' }}>{complaint.ml_prediction.predicted_category}</strong>
          </div>
        )}

        {/* Assigned Department */}
        {complaint.assigned_department && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', color: 'var(--color-text-secondary)', padding: '0.5rem 0' }}>
            <Building2 size={16} color="var(--color-primary)" />
            <span>Assigned Enforcement Authority: <strong>{complaint.assigned_department.name}</strong> ({complaint.assigned_department.code})</span>
          </div>
        )}

      </div>

      {/* Grid: Map & Complete Status Timeline */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        
        {/* Exact Location Map (Citizen is authorized to view their OWN location) */}
        <div className="card" style={{ padding: '1.25rem' }}>
          <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <MapPin size={16} /> Incident Location
          </h3>
          <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', marginBottom: '0.75rem' }}>
            {complaint.address}, {complaint.district} (GPS: {complaint.latitude}, {complaint.longitude})
          </p>
          <MaharashtraMap
            mode="exact_view"
            exactLocation={{
              lat: complaint.latitude,
              lon: complaint.longitude,
              label: `#${complaint.complaint_number}`,
              address: complaint.address
            }}
            height="300px"
          />
        </div>

        {/* Complete Status History Timeline */}
        <div className="card" style={{ padding: '1.25rem' }}>
          <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Clock size={16} /> Complete Status History
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', position: 'relative', paddingLeft: '1.5rem', borderLeft: '2px solid var(--color-border)' }}>
            {complaint.status_history && complaint.status_history.map((hist, idx) => (
              <div key={hist.id} style={{ position: 'relative' }}>
                <span style={{
                  position: 'absolute',
                  left: '-1.85rem',
                  top: '2px',
                  width: '10px',
                  height: '10px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-accent-dark)'
                }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
                  <StatusBadge status={hist.new_status} />
                  <span style={{ fontSize: '0.6875rem', color: 'var(--color-text-subtle)' }}>
                    {formatDateTime(hist.created_at)}
                  </span>
                </div>
                <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', lineHeight: 1.4 }}>
                  {hist.comments || 'Status updated by system.'}
                </p>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Relevant Recommendations */}
      {complaint.applicable_recommendations && complaint.applicable_recommendations.length > 0 && (
        <div className="card">
          <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <BookOpen size={16} /> Applicable Statutory Prevention Guidance
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
            {complaint.applicable_recommendations.map((rec) => (
              <div key={rec.id} style={{ backgroundColor: 'var(--color-bg-warm)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--color-border)' }}>
                <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '0.5rem' }}>
                  {rec.title}
                </h4>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                  Authority: <strong>{rec.responsible_authority}</strong>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal: Resolution Confirmation / Dispute */}
      {showConfirmModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--color-primary)', marginBottom: '0.5rem' }}>
              {confirmStatus ? 'Confirm Resolution' : 'Report Problem Continues'}
            </h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', marginBottom: '1.25rem' }}>
              {confirmStatus
                ? 'By confirming, you certify that the pollution infraction has ceased.'
                : 'Reporting that the issue continues will immediately re-open this complaint to "Under Review" for administrative inspection.'}
            </p>

            <form onSubmit={handleResolutionSubmit}>
              <div className="form-group">
                <label className="form-label">Citizen Remarks (Optional)</label>
                <textarea
                  rows={3}
                  placeholder={confirmStatus ? 'e.g. Smoke has cleared, thank you.' : 'e.g. Loudspeaker still active tonight after 11 PM...'}
                  value={resolutionFeedback}
                  onChange={(e) => setResolutionFeedback(e.target.value)}
                  className="form-textarea"
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setShowConfirmModal(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={confirmLoading}
                  className="btn btn-primary"
                  style={{ backgroundColor: confirmStatus ? '#15803d' : '#b91c1c' }}
                >
                  {confirmLoading ? 'Submitting...' : confirmStatus ? 'Confirm Issue Resolved' : 'Re-Open Complaint for Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
