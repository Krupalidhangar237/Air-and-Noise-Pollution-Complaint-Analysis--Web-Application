import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ShieldAlert, ArrowLeft, MapPin, Building2, AlertTriangle,
  CheckCircle2, Clock, User, Check, X, Edit3, Flag, FileText, Send
} from 'lucide-react';
import { adminApi } from '../api/client';
import StatusBadge from '../components/StatusBadge';
import SeverityBadge from '../components/SeverityBadge';
import TypeBadge from '../components/TypeBadge';
import MaharashtraMap from '../components/MaharashtraMap';
import { formatComplaintDateTime, getTimeOfDayBadgeStyle, formatDateTime } from '../utils/dateUtils';

const MAHARASHTRA_CATEGORIES = [
  "Air Pollution - PM2.5 (Fine Particulate Smog)",
  "Air Pollution - PM10 (Coarse Dust & Construction)",
  "Air Pollution - NO2 (Automobile Exhaust & Traffic)",
  "Air Pollution - SO2 (Industrial Emissions & Boiler Smog)",
  "Air Pollution - CO (Vehicle Idling & Gas Burning)",
  "Air Pollution - O3 (Ground-level Ozone Smog)",
  "Air Pollution - NH3 (Garbage Decay & Agricultural Ammonia)",
  "Loudspeaker / DJ Noise",
  "Construction & Drilling Noise",
  "Industrial Machinery & Plant Noise",
  "Commercial Hub Noise",
  "Traffic & Pressure Horn Noise",
  "Garbage Dumping & Burning",
  "Agricultural Residue / Crop Burning",
  "Quarrying & Stone Crushing Noise",
  "Late Night Party / Event Noise",
  "Automobile Repair & Workshop Noise",
  "Generator Set (Genset) Noise",
  "Firecracker / Pyrotechnic Noise",
  "Airport / Low-flying Aircraft Noise",
  "Railway Yard & Train Shunting Noise"
];

export default function AdminComplaintDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Status Update state
  const [newStatus, setNewStatus] = useState('');
  const [statusComments, setStatusComments] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [statusUpdating, setStatusUpdating] = useState(false);

  // Department Assignment state
  const [selectedDeptId, setSelectedDeptId] = useState('');
  const [deptComments, setDeptComments] = useState('');
  const [deptAssigning, setDeptAssigning] = useState(false);

  // Priority Override state
  const [overridePriorityVal, setOverridePriorityVal] = useState('High');
  const [priorityReason, setPriorityReason] = useState('');
  const [priorityUpdating, setPriorityUpdating] = useState(false);
  const [showPriorityModal, setShowPriorityModal] = useState(false);

  // ML Correction state
  const [showCorrectionModal, setShowCorrectionModal] = useState(false);
  const [correctionField, setCorrectionField] = useState('category');
  const [correctedValue, setCorrectedValue] = useState('');
  const [correctionReason, setCorrectionReason] = useState('');
  const [approveRetraining, setApproveRetraining] = useState(true);
  const [correcting, setCorrecting] = useState(false);

  const fetchDetails = async () => {
    setLoading(true);
    setError('');
    try {
      const [compRes, deptsRes] = await Promise.all([
        adminApi.getComplaintDetail(id),
        adminApi.getDepartments()
      ]);
      setComplaint(compRes);
      setDepartments(deptsRes || []);
      setNewStatus(compRes.status);
      if (compRes.assigned_department_id) {
        setSelectedDeptId(compRes.assigned_department_id.toString());
      }
    } catch (err) {
      setError(err.message || 'Failed to load complaint investigation details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    if (newStatus === 'Rejected' && !rejectionReason.trim()) {
      alert('Rejection reason is strictly mandatory when rejecting a citizen complaint.');
      return;
    }

    setStatusUpdating(true);
    setSuccessMsg('');
    try {
      await adminApi.updateStatus(id, newStatus, statusComments, rejectionReason);
      setSuccessMsg(`Status successfully transitioned to ${newStatus}. Citizen notified.`);
      setRejectionReason('');
      setStatusComments('');
      await fetchDetails();
    } catch (err) {
      alert(`Error updating status: ${err.message}`);
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleDeptAssign = async (e) => {
    e.preventDefault();
    if (!selectedDeptId) return;

    setDeptAssigning(true);
    setSuccessMsg('');
    try {
      await adminApi.assignDepartment(id, parseInt(selectedDeptId, 10), deptComments);
      setSuccessMsg('Department routing confirmed and updated.');
      setDeptComments('');
      await fetchDetails();
    } catch (err) {
      alert(`Error assigning department: ${err.message}`);
    } finally {
      setDeptAssigning(false);
    }
  };

  const handlePriorityOverride = async (e) => {
    e.preventDefault();
    if (!priorityReason.trim()) {
      alert('A justification reason is required when overriding priority.');
      return;
    }

    setPriorityUpdating(true);
    try {
      await adminApi.overridePriority(id, overridePriorityVal, priorityReason);
      setShowPriorityModal(false);
      setPriorityReason('');
      setSuccessMsg(`Priority successfully overridden to ${overridePriorityVal}.`);
      await fetchDetails();
    } catch (err) {
      alert(`Error overriding priority: ${err.message}`);
    } finally {
      setPriorityUpdating(false);
    }
  };

  const handleCorrectionSubmit = async (e) => {
    e.preventDefault();
    if (!correctedValue.trim()) {
      alert('Please specify the corrected value.');
      return;
    }
    if (!correctionReason.trim()) {
      alert('Please provide an administrative reason for the correction.');
      return;
    }

    setCorrecting(true);
    try {
      await adminApi.correctPrediction(
        id,
        correctionField,
        correctedValue,
        correctionReason,
        approveRetraining
      );
      setShowCorrectionModal(false);
      setCorrectionReason('');
      setCorrectedValue('');
      setSuccessMsg('Prediction correction recorded and applied to complaint record.');
      await fetchDetails();
    } catch (err) {
      alert(`Error correcting prediction: ${err.message}`);
    } finally {
      setCorrecting(false);
    }
  };

  if (loading || !complaint) {
    return (
      <div className="container" style={{ paddingTop: '3rem', textAlign: 'center', color: 'var(--color-text-subtle)' }}>
        Loading comprehensive complaint investigation dossier...
      </div>
    );
  }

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

  const pred = complaint.ml_prediction || complaint.prediction;
  const reviewReasons = parseUncertaintyReasons(pred);
  const reviewTooltip = reviewReasons.length > 0 ? reviewReasons.join('; ') : 'Classification confidence below verification threshold (<65%)';
  const timeInfo = formatComplaintDateTime(complaint.created_at);
  const timeBadge = getTimeOfDayBadgeStyle(timeInfo.timeOfDay);

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '3.5rem' }}>
      
      {/* Back button and title */}
      <div style={{ marginBottom: '1.5rem' }}>
        <Link
          to="/admin/complaints"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8125rem', color: 'var(--color-text-secondary)', textDecoration: 'none', marginBottom: '0.75rem' }}
        >
          <ArrowLeft size={16} /> Back to Master Complaints Ledger
        </Link>
        
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--color-primary)', textTransform: 'uppercase' }}>
                Complaint Investigation Dossier
              </span>
              <StatusBadge status={complaint.status} />
              {pred?.requires_manual_review && (
                <span
                  title={reviewTooltip}
                  style={{ fontSize: '0.6875rem', backgroundColor: '#fef3c7', color: '#92400e', fontWeight: 700, padding: '2px 8px', borderRadius: '9999px', display: 'flex', alignItems: 'center', gap: '3px', cursor: 'help' }}
                >
                  <AlertTriangle size={11} color="#92400e" /> REVIEW FLAGGED
                </span>
              )}
            </div>
            <h1 style={{ fontSize: '1.875rem', fontWeight: 800, color: 'var(--color-primary)' }}>
              Complaint #{complaint.complaint_number}
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', fontSize: '0.8125rem', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <Clock size={13} color="var(--color-primary)" />
                Submitted: <strong>{timeInfo.dayOfWeek}, {timeInfo.dateStr} at {timeInfo.timeStr} (IST)</strong>
              </span>
              <span style={{ fontSize: '9px', fontWeight: 700, padding: '2px 6px', borderRadius: '4px', ...timeBadge }}>
                {timeInfo.timeOfDay}
              </span>
              <span>•</span>
              <span>Jurisdiction: <strong>{complaint.district}</strong></span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={() => setShowPriorityModal(true)}
              className="btn btn-secondary"
              style={{ padding: '0.5rem 0.85rem' }}
            >
              <Flag size={14} /> Priority Override
            </button>
            <button
              onClick={() => {
                setCorrectionField('category');
                setCorrectedValue(pred?.predicted_category || '');
                setShowCorrectionModal(true);
              }}
              className="btn btn-secondary"
              style={{ padding: '0.5rem 0.85rem' }}
            >
              <Edit3 size={14} /> Edit Classification
            </button>
          </div>
        </div>
      </div>

      {successMsg && (
        <div style={{ backgroundColor: '#dcfce7', border: '1px solid #86efac', color: '#166534', padding: '0.85rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.8125rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle2 size={16} /> {successMsg}
        </div>
      )}

      {/* Duplicate Alert Banner if flagged */}
      {complaint.is_duplicate_flag && (
        <div style={{ backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', color: '#1e40af', padding: '1rem', borderRadius: '10px', marginBottom: '1.5rem', display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
          <AlertTriangle size={20} color="#2563eb" style={{ marginTop: '2px', flexShrink: 0 }} />
          <div>
            <h4 style={{ fontSize: '0.875rem', fontWeight: 700, margin: '0 0 0.25rem 0' }}>
              Potential Spatial Cluster Duplicate
            </h4>
            <p style={{ fontSize: '0.8125rem', margin: 0, opacity: 0.9 }}>
              This complaint shares geospatial proximity (within 500m) and textual similarity with existing reports in {complaint.district}. Verify against existing cluster actions before dispatching duplicate municipal crews.
            </p>
          </div>
        </div>
      )}

      {/* Two Column Layout: Left Details / Right Actions & Map */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        
        {/* LEFT COLUMN: Citizen & Text & ML Telemetry */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Complaint Text & Citizen Info */}
          <div className="card">
            <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase', marginBottom: '1rem' }}>
              Citizen Incident Report
            </h3>

            <div style={{ backgroundColor: '#fcfbf7', padding: '1rem', borderRadius: '8px', border: '1px solid var(--color-border)', marginBottom: '1rem' }}>
              <div style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'var(--color-text-subtle)', textTransform: 'uppercase', marginBottom: '4px' }}>
                SUBMITTED GRIEVANCE DESCRIPTION
              </div>
              <p style={{ fontSize: '0.9375rem', lineHeight: 1.6, color: 'var(--color-text-main)', margin: 0, whiteSpace: 'pre-wrap' }}>
                "{complaint.description}"
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem', fontSize: '0.8125rem' }}>
              <div>
                <span style={{ color: 'var(--color-text-subtle)', display: 'block', fontSize: '0.6875rem', textTransform: 'uppercase' }}>Citizen Name</span>
                <strong>{complaint.citizen_name || 'Anonymous Citizen'}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--color-text-subtle)', display: 'block', fontSize: '0.6875rem', textTransform: 'uppercase' }}>Citizen Email</span>
                <strong>{complaint.citizen_email || '—'}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--color-text-subtle)', display: 'block', fontSize: '0.6875rem', textTransform: 'uppercase' }}>Administrative Jurisdiction</span>
                <strong>{complaint.district}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--color-text-subtle)', display: 'block', fontSize: '0.6875rem', textTransform: 'uppercase' }}>Locality / Landmark</span>
                <strong>{complaint.landmark || complaint.city || 'State Jurisdiction'}</strong>
              </div>
            </div>
          </div>

          {/* Complaint Classification */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase', margin: 0 }}>
                Complaint Classification
              </h3>
            </div>

            {/* Review Flag Alert Banner */}
            {pred?.requires_manual_review && (
              <div style={{
                backgroundColor: '#fffbeb',
                border: '1px solid #fde68a',
                padding: '0.75rem 1rem',
                borderRadius: '8px',
                marginBottom: '1rem',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px'
              }}>
                <AlertTriangle size={16} color="#b45309" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#92400e', marginBottom: '2px' }}>
                    Manual Review Recommended
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#78350f', lineHeight: 1.4 }}>
                    {reviewReasons.length > 0 ? (
                      <ul style={{ margin: '3px 0 0 0', paddingLeft: '1.1rem' }}>
                        {reviewReasons.map((r, i) => <li key={i}>{r}</li>)}
                      </ul>
                    ) : (
                      'Prediction confidence fell below statutory verification threshold (<65%).'
                    )}
                  </div>
                </div>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', marginBottom: '1rem' }}>
              <div style={{ backgroundColor: '#f8fafc', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)' }}>
                <span style={{ fontSize: '0.6875rem', color: 'var(--color-text-subtle)', display: 'block', marginBottom: '4px' }}>Type</span>
                <div><TypeBadge type={pred?.predicted_type || 'Air'} /></div>
              </div>

              <div style={{ backgroundColor: '#f8fafc', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)' }}>
                <span style={{ fontSize: '0.6875rem', color: 'var(--color-text-subtle)', display: 'block', marginBottom: '4px' }}>Severity</span>
                <div><SeverityBadge severity={pred?.predicted_severity || 'Medium'} /></div>
              </div>

              <div style={{ backgroundColor: '#f8fafc', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)' }}>
                <span style={{ fontSize: '0.6875rem', color: 'var(--color-text-subtle)', display: 'block' }}>Operational Priority</span>
                <strong style={{ fontSize: '0.875rem', color: complaint.priority_override ? '#b91c1c' : 'var(--color-primary)', display: 'block', margin: '4px 0' }}>
                  {complaint.priority_override || complaint.suggested_priority || 'Standard'}
                </strong>
                <span style={{ fontSize: '0.6875rem', color: 'var(--color-text-subtle)' }}>
                  {complaint.priority_override ? 'Overridden' : 'Standard'}
                </span>
              </div>
            </div>

            <div style={{ backgroundColor: '#f8fafc', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)', marginBottom: '1rem' }}>
              <div style={{ fontSize: '0.6875rem', color: 'var(--color-text-subtle)', textTransform: 'uppercase', marginBottom: '4px' }}>
                Source Category
              </div>
              <strong style={{ fontSize: '0.875rem', color: 'var(--color-text-main)', display: 'block' }}>
                {pred?.predicted_category || 'Environmental Source'}
              </strong>
            </div>

            {/* Citizen Resolution Feedback info if available */}
            {complaint.is_confirmed_by_citizen !== null && (
              <div style={{
                backgroundColor: complaint.is_confirmed_by_citizen ? '#dcfce7' : '#fee2e2',
                border: `1px solid ${complaint.is_confirmed_by_citizen ? '#86efac' : '#f87171'}`,
                padding: '0.75rem',
                borderRadius: '8px',
                fontSize: '0.8125rem'
              }}>
                <div style={{ fontWeight: 700, color: complaint.is_confirmed_by_citizen ? '#166534' : '#b91c1c', marginBottom: '2px' }}>
                  {complaint.is_confirmed_by_citizen ? '✓ Citizen Confirmed Resolution' : '⚠ Citizen Disputed Resolution (Still Experiencing Issue)'}
                </div>
                {complaint.citizen_feedback_text && (
                  <p style={{ margin: 0, color: 'var(--color-text-main)', fontSize: '0.75rem' }}>
                    Remarks: "{complaint.citizen_feedback_text}"
                  </p>
                )}
              </div>
            )}

          </div>

          {/* Timeline of Status and Audit History */}
          <div className="card">
            <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase', marginBottom: '1rem' }}>
              Lifecycle Status &amp; Audit Trail
            </h3>

            {(!complaint.history || complaint.history.length === 0) ? (
              <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-subtle)', margin: 0 }}>
                Initial submission recorded. No subsequent transitions logged yet.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {complaint.history.map((h, i) => (
                  <div key={i} style={{ display: 'flex', gap: '0.75rem', fontSize: '0.8125rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-primary)', marginTop: '5px' }} />
                      {i < complaint.history.length - 1 && (
                        <div style={{ width: '2px', flex: 1, backgroundColor: 'var(--color-border)', margin: '4px 0' }} />
                      )}
                    </div>
                    <div style={{ flex: 1, backgroundColor: '#fcfbf7', padding: '0.65rem 0.85rem', borderRadius: '6px', border: '1px solid var(--color-border)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
                        <span style={{ fontWeight: 700, color: 'var(--color-primary)' }}>
                          {h.previous_status} &rarr; {h.new_status}
                        </span>
                        <span style={{ fontSize: '0.6875rem', color: 'var(--color-text-subtle)' }}>
                          {formatDateTime(h.created_at)}
                        </span>
                      </div>
                      {h.comments && (
                        <p style={{ margin: '2px 0 0 0', color: 'var(--color-text-secondary)', fontSize: '0.75rem' }}>
                          {h.comments}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* RIGHT COLUMN: Exact Location Map & Administrative Action Forms */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Exact Map Inspection */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <MapPin size={16} color="var(--color-primary)" />
                <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase', margin: 0 }}>
                  Exact Geospatial Coordinates
                </h3>
              </div>
              <span style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: 'var(--color-text-subtle)' }}>
                {complaint.latitude.toFixed(4)}° N, {complaint.longitude.toFixed(4)}° E
              </span>
            </div>

            <div style={{ height: '240px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--color-border)', marginBottom: '0.75rem' }}>
              <MaharashtraMap
                mode="exact"
                exactLocation={{ lat: complaint.latitude, lng: complaint.longitude }}
              />
            </div>

            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', display: 'flex', justifyContent: 'space-between' }}>
              <span>Jurisdictional District: <strong>{complaint.district}</strong></span>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${complaint.latitude},${complaint.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: 'var(--color-primary)', fontWeight: 600, textDecoration: 'none' }}
              >
                External Satellite View &rarr;
              </a>
            </div>
          </div>

          {/* Department Assignment Action */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1rem' }}>
              <Building2 size={16} color="var(--color-primary)" />
              <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase', margin: 0 }}>
                Department Routing &amp; Dispatch
              </h3>
            </div>

            <form onSubmit={handleDeptAssign}>
              <div style={{ marginBottom: '0.75rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-subtle)', marginBottom: '4px' }}>
                  Designated Enforcement Authority
                </label>
                <select
                  value={selectedDeptId}
                  onChange={(e) => setSelectedDeptId(e.target.value)}
                  className="input-field"
                  style={{ fontSize: '0.8125rem' }}
                >
                  <option value="">Select Responsible Department</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.district})
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-subtle)', marginBottom: '4px' }}>
                  Dispatch Instructions / Remarks
                </label>
                <input
                  type="text"
                  placeholder="e.g. Dispatched to regional inspection squad for physical decibel verification"
                  value={deptComments}
                  onChange={(e) => setDeptComments(e.target.value)}
                  className="input-field"
                  style={{ fontSize: '0.8125rem' }}
                />
              </div>

              <button
                type="submit"
                disabled={deptAssigning || !selectedDeptId}
                className="btn btn-primary"
                style={{ width: '100%', padding: '0.65rem' }}
              >
                {deptAssigning ? 'Confirming Dispatch...' : 'Confirm Department Routing'}
              </button>
            </form>
          </div>

          {/* Status Update Action (CRITICAL: Rejection strictly requires reason) */}
          <div className="card">
            <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase', marginBottom: '1rem' }}>
              Update Grievance Status
            </h3>

            <form onSubmit={handleStatusSubmit}>
              <div style={{ marginBottom: '0.75rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-subtle)', marginBottom: '4px' }}>
                  Target Lifecycle State
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="input-field"
                  style={{ fontSize: '0.8125rem' }}
                >
                  <option value="Submitted">Submitted (New)</option>
                  <option value="Under Review">Under Review</option>
                  <option value="In Progress">In Progress (Field Action)</option>
                  <option value="Resolved">Resolved (Action Completed)</option>
                  <option value="Rejected">Rejected (Non-actionable)</option>
                </select>
              </div>

              {newStatus === 'Rejected' && (
                <div style={{ marginBottom: '0.75rem' }}>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#b91c1c', marginBottom: '4px' }}>
                    Mandatory Rejection Reason *
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Clearly explain the grounds for rejection (e.g., coordinates verified private residence without violation, duplicate of existing FIR, out of jurisdiction)..."
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    className="input-field"
                    style={{ fontSize: '0.8125rem', borderColor: '#f87171' }}
                    required
                  />
                </div>
              )}

              {newStatus !== 'Rejected' && (
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-subtle)', marginBottom: '4px' }}>
                    Action Notes / Update Summary (Sent to Citizen)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Provide a concise summary of municipal action or inspection findings..."
                    value={statusComments}
                    onChange={(e) => setStatusComments(e.target.value)}
                    className="input-field"
                    style={{ fontSize: '0.8125rem' }}
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={statusUpdating}
                className="btn btn-primary"
                style={{ width: '100%', padding: '0.65rem', backgroundColor: newStatus === 'Rejected' ? '#b91c1c' : undefined }}
              >
                {statusUpdating ? 'Updating Status...' : `Apply Status: ${newStatus}`}
              </button>
            </form>
          </div>

        </div>

      </div>

      {/* MODAL: Priority Override */}
      {showPriorityModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem'
        }}>
          <div className="card" style={{ maxWidth: '440px', width: '100%', padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--color-primary)', marginBottom: '0.5rem' }}>
              Override Complaint Priority
            </h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', marginBottom: '1rem' }}>
              Administrative override requires an explicit justification logged in the tamper-evident audit record.
            </p>

            <form onSubmit={handlePriorityOverride}>
              <div style={{ marginBottom: '0.75rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '4px' }}>Priority Level</label>
                <select
                  value={overridePriorityVal}
                  onChange={(e) => setOverridePriorityVal(e.target.value)}
                  className="input-field"
                >
                  <option value="Critical">Critical (Immediate Emergency Action)</option>
                  <option value="High">High Priority</option>
                  <option value="Medium">Medium Priority</option>
                  <option value="Low">Low Priority</option>
                </select>
              </div>

              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '4px' }}>Justification Reason *</label>
                <textarea
                  rows={3}
                  placeholder="e.g. Proximity to major pediatric hospital warrants immediate escalation to Critical"
                  value={priorityReason}
                  onChange={(e) => setPriorityReason(e.target.value)}
                  className="input-field"
                  required
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setShowPriorityModal(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={priorityUpdating}
                  className="btn btn-primary"
                >
                  {priorityUpdating ? 'Saving...' : 'Confirm Priority Override'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Complaint Classification Update */}
      {showCorrectionModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem'
        }}>
          <div className="card" style={{ maxWidth: '500px', width: '100%', padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--color-primary)', marginBottom: '0.5rem' }}>
              Update Complaint Classification
            </h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', marginBottom: '1rem' }}>
              Update the category, type, or severity of this complaint.
            </p>

            <form onSubmit={handleCorrectionSubmit}>
              <div style={{ marginBottom: '0.75rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '4px' }}>Classification Field</label>
                <select
                  value={correctionField}
                  onChange={(e) => {
                    setCorrectionField(e.target.value);
                    setCorrectedValue('');
                  }}
                  className="input-field"
                >
                  <option value="category">Pollution Source Category</option>
                  <option value="pollution_type">Pollution Type (Air vs. Noise)</option>
                  <option value="severity">Severity (Low, Medium, High)</option>
                </select>
              </div>

              <div style={{ marginBottom: '0.75rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '4px' }}>New Value</label>
                {correctionField === 'category' ? (
                  <select
                    value={correctedValue}
                    onChange={(e) => setCorrectedValue(e.target.value)}
                    className="input-field"
                    required
                  >
                    <option value="">Select Source Category</option>
                    {MAHARASHTRA_CATEGORIES.map((cat, idx) => (
                      <option key={idx} value={cat}>{cat}</option>
                    ))}
                  </select>
                ) : correctionField === 'pollution_type' ? (
                  <select
                    value={correctedValue}
                    onChange={(e) => setCorrectedValue(e.target.value)}
                    className="input-field"
                    required
                  >
                    <option value="Air">Air</option>
                    <option value="Noise">Noise</option>
                  </select>
                ) : (
                  <select
                    value={correctedValue}
                    onChange={(e) => setCorrectedValue(e.target.value)}
                    className="input-field"
                    required
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                )}
              </div>

              <div style={{ marginBottom: '0.75rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '4px' }}>Reason for Update *</label>
                <textarea
                  rows={2}
                  placeholder="Provide reason for updating the classification..."
                  value={correctionReason}
                  onChange={(e) => setCorrectionReason(e.target.value)}
                  className="input-field"
                  required
                />
              </div>

              <div style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input
                  type="checkbox"
                  id="approveRetraining"
                  checked={approveRetraining}
                  onChange={(e) => setApproveRetraining(e.target.checked)}
                />
                <label htmlFor="approveRetraining" style={{ fontSize: '0.75rem', color: 'var(--color-text-main)', cursor: 'pointer' }}>
                  Log updated classification in system records
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setShowCorrectionModal(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={correcting}
                  className="btn btn-primary"
                >
                  {correcting ? 'Saving...' : 'Save Classification'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
