import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Send, MapPin, Navigation, AlertCircle, CheckCircle2, Shield, Info, ArrowRight } from 'lucide-react';
import { complaintApi } from '../api/client';
import MaharashtraMap from '../components/MaharashtraMap';

// Maharashtra bounds
const MAHA_MIN_LAT = 15.6024;
const MAHA_MAX_LAT = 22.0284;
const MAHA_MIN_LON = 72.6369;
const MAHA_MAX_LON = 80.8909;

export default function SubmitComplaintPage() {
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [location, setLocation] = useState(null); // { lat, lon }
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedResult, setSubmittedResult] = useState(null);

  const navigate = useNavigate();

  // Detect GPS Location
  const handleDetectLocation = () => {
    setError('');
    if (!navigator.geolocation) {
      setError('Browser geolocation is not supported by your browser. Please select location on the map.');
      return;
    }

    setDetectingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = Number(position.coords.latitude.toFixed(6));
        const lon = Number(position.coords.longitude.toFixed(6));

        if (lat < MAHA_MIN_LAT || lat > MAHA_MAX_LAT || lon < MAHA_MIN_LON || lon > MAHA_MAX_LON) {
          setError(`Detected GPS coordinates (${lat}, ${lon}) fall outside Maharashtra state jurisdiction. Please pin an incident location inside Maharashtra.`);
        } else {
          setLocation({ lat, lon });
          if (!address) {
            setAddress(`GPS Location near (${lat}, ${lon})`);
          }
        }
        setDetectingLocation(false);
      },
      (err) => {
        setError(`Geolocation permission denied or timed out (${err.message}). Please click your incident location on the map below.`);
        setDetectingLocation(false);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  // Handle map click
  const handleMapLocationSelect = (coords) => {
    setError('');
    const { lat, lon } = coords;
    if (lat < MAHA_MIN_LAT || lat > MAHA_MAX_LAT || lon < MAHA_MIN_LON || lon > MAHA_MAX_LON) {
      setError(`Coordinates (${lat}, ${lon}) fall outside Maharashtra state boundary. Please click inside Maharashtra.`);
      return;
    }
    setLocation(coords);
    if (!address) {
      setAddress(`Pinned location (${lat}, ${lon})`);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!location) {
      setError('Incident location is mandatory. Please use the GPS button or click on the map to pin the location.');
      return;
    }

    if (description.trim().length < 15) {
      setError('Please provide at least 15 characters describing the issue.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await complaintApi.submit({
        description: description.trim(),
        latitude: location.lat,
        longitude: location.lon,
        address: address.trim() || 'Maharashtra',
        city: city.trim() || 'Maharashtra'
      });
      setSubmittedResult(result);
    } catch (err) {
      setError(err.message || 'Failed to lodge complaint. Please check your network connection.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ paddingTop: '2.5rem', paddingBottom: '3.5rem', maxWidth: '840px' }}>
      
      {/* Title */}
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ fontSize: '1.875rem', fontWeight: 800, color: 'var(--color-primary)', marginTop: '0.25rem', marginBottom: '0.5rem' }}>
          Submit Pollution Complaint
        </h1>
        <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
          Provide the complaint description and pin the incident location to lodge your complaint.
        </p>
      </div>

      {error && (
        <div style={{
          backgroundColor: '#fef2f2',
          border: '1px solid #fecaca',
          color: '#b91c1c',
          padding: '0.875rem',
          borderRadius: '10px',
          fontSize: '0.8125rem',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      {/* Complaint Form */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* Section 1: Detailed Description */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <label className="form-label" style={{ margin: 0 }}>
              Detailed Description <span style={{ color: '#dc2626' }}>*</span>
            </label>
            <span style={{ fontSize: '0.75rem', color: description.length > 2000 ? '#dc2626' : 'var(--color-text-subtle)' }}>
              {description.length} / 2000 characters (min 15)
            </span>
          </div>

          <textarea
            required
            rows={5}
            placeholder="Describe the environmental incident in detail (e.g. source of emission or noise, specific time of occurrence, frequency, health symptoms observed, whether construction work is occurring past 10 PM)..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="form-textarea"
          />
        </div>

        {/* Section 2: Mandatory Location Capture */}
        <div className="card">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <div>
              <label className="form-label" style={{ margin: 0 }}>
                Incident Location <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)' }}>
                Mandatory within Maharashtra jurisdiction
              </span>
            </div>

            <button
              type="button"
              onClick={handleDetectLocation}
              disabled={detectingLocation}
              className="btn btn-sage"
              style={{ padding: '0.45rem 0.85rem', fontSize: '0.8125rem' }}
            >
              <Navigation size={14} className={detectingLocation ? 'spin' : ''} />
              {detectingLocation ? 'Detecting GPS...' : 'Use My Current Location'}
            </button>
          </div>

          {/* Coordinate indicator banner */}
          <div style={{
            backgroundColor: location ? 'var(--color-accent-subtle)' : 'var(--color-bg-cream)',
            border: '1px solid var(--color-border)',
            borderRadius: '8px',
            padding: '0.625rem 0.875rem',
            fontSize: '0.8125rem',
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.5rem',
            flexWrap: 'wrap'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <MapPin size={16} color="var(--color-primary)" />
              {location ? (
                <span>
                  <strong>Selected Coordinates:</strong> Lat {location.lat}, Lon {location.lon}
                </span>
              ) : (
                <span style={{ color: 'var(--color-text-subtle)' }}>
                  No location pinned yet. Click on the Maharashtra map below or click "Use My Current Location".
                </span>
              )}
            </div>
            {location && (
              <span style={{ fontSize: '0.6875rem', backgroundColor: '#15803d', color: '#ffffff', fontWeight: 700, padding: '2px 6px', borderRadius: '4px' }}>
                VALID MAHARASHTRA LOCATION
              </span>
            )}
          </div>

          {/* Interactive Map Picker */}
          <div style={{ marginBottom: '1.25rem' }}>
            <p style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', marginBottom: '0.5rem' }}>
              Click anywhere on the Maharashtra map to position the incident pin:
            </p>
            <MaharashtraMap
              mode="picker"
              pickerLocation={location}
              onLocationSelect={handleMapLocationSelect}
              height="340px"
            />
          </div>

          {/* Address Details */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div>
              <label className="form-label">Street Address / Landmark <span style={{ color: '#dc2626' }}>*</span></label>
              <input
                type="text"
                required
                placeholder="e.g. Near Metro Pillar 14, FC Road, Shivajinagar"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="form-input"
              />
            </div>
            <div>
              <label className="form-label">City / Town</label>
              <input
                type="text"
                placeholder="e.g. Pune, Mumbai, Nagpur"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="form-input"
              />
            </div>
          </div>
        </div>

        {/* Submit Action */}
        <button
          type="submit"
          disabled={submitting || !location || description.length < 15}
          className="btn btn-primary"
          style={{ padding: '0.875rem', fontSize: '1rem' }}
        >
          {submitting ? 'Submitting Complaint...' : 'Submit Complaint'}
          <Send size={18} />
        </button>

      </form>

      {/* Success Modal */}
      {submittedResult && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ textAlign: 'center' }}>
            <div style={{
              backgroundColor: '#dcfce7',
              color: '#15803d',
              width: '54px',
              height: '54px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1rem auto'
            }}>
              <CheckCircle2 size={32} />
            </div>

            <h3 style={{ fontSize: '1.375rem', fontWeight: 800, color: 'var(--color-primary)', marginBottom: '0.25rem' }}>
              Complaint Registered Successfully!
            </h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: '1.25rem' }}>
              Your grievance has been assigned Tracking ID:
              <br />
              <strong style={{ fontSize: '1.25rem', color: 'var(--color-primary)', display: 'inline-block', marginTop: '0.25rem' }}>
                #{submittedResult.complaint_number}
              </strong>
            </p>

            {/* Clean Citizen Summary */}
            <div style={{
              backgroundColor: 'var(--color-bg-cream)',
              border: '1px solid var(--color-border)',
              borderRadius: '10px',
              padding: '1rem',
              textAlign: 'left',
              fontSize: '0.8125rem',
              marginBottom: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.35rem' }}>
                <span style={{ color: 'var(--color-text-subtle)' }}>Tracking ID:</span>
                <strong>#{submittedResult.complaint_number}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.35rem' }}>
                <span style={{ color: 'var(--color-text-subtle)' }}>Status:</span>
                <span style={{ color: '#059669', fontWeight: 700 }}>Submitted</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.35rem' }}>
                <span style={{ color: 'var(--color-text-subtle)' }}>Location / District:</span>
                <strong>{submittedResult.district || submittedResult.city || 'Maharashtra'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-text-subtle)' }}>Assigned Authority:</span>
                <strong>{submittedResult.assigned_department?.name || 'Local Environmental Officer'}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <Link
                to={`/citizen/complaints/${submittedResult.id}`}
                className="btn btn-primary"
                style={{ flex: 1 }}
              >
                Track Status →
              </Link>
              <Link
                to="/citizen/dashboard"
                className="btn btn-secondary"
                style={{ flex: 1 }}
              >
                My Dashboard
              </Link>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
