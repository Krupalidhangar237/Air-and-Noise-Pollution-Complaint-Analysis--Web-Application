import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, CircleMarker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// Fix Leaflet default marker icons in bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

// Click handler component for Location Picker Mode
function LocationPickerHandler({ onSelectLocation }) {
  useMapEvents({
    click(e) {
      if (onSelectLocation) {
        onSelectLocation({
          lat: Number(e.latlng.lat.toFixed(6)),
          lon: Number(e.latlng.lng.toFixed(6))
        });
      }
    }
  });
  return null;
}

export default function MaharashtraMap({
  mode = 'aggregate', // 'aggregate', 'picker', or 'exact_view'
  districts = [],
  selectedDistrict = null,
  onDistrictClick = null,
  pickerLocation = null,
  onLocationSelect = null,
  exactLocation = null, // { lat, lon, label }
  height = '480px'
}) {
  const maharashtraCenter = [19.0760, 75.8777]; // Geographic Center of Maharashtra
  const defaultZoom = 7;

  return (
    <div style={{ height, width: '100%', position: 'relative', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--color-border)' }}>
      <MapContainer
        center={exactLocation ? [exactLocation.lat, exactLocation.lon] : maharashtraCenter}
        zoom={exactLocation ? 13 : defaultZoom}
        scrollWheelZoom={true}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* MODE 1: PUBLIC DISTRICT AGGREGATES */}
        {mode === 'aggregate' && districts.map((d) => {
          if (!d.center_lat || !d.center_lon) return null;
          const count = d.total_complaints || 0;
          // Radius proportional to complaint density
          const radius = Math.min(28, Math.max(10, count * 3));
          const hasComplaints = count > 0;
          const dominantColor = d.air_count >= d.noise_count ? '#d97706' : '#2563eb';

          return (
            <CircleMarker
              key={d.district}
              center={[d.center_lat, d.center_lon]}
              radius={radius}
              pathOptions={{
                color: hasComplaints ? dominantColor : '#94a3b8',
                fillColor: hasComplaints ? dominantColor : '#cbd5e1',
                fillOpacity: hasComplaints ? 0.75 : 0.35,
                weight: 2
              }}
              eventHandlers={{
                click: () => {
                  if (onDistrictClick) onDistrictClick(d);
                }
              }}
            >
              <Popup>
                <div style={{ padding: '0.25rem', minWidth: '170px' }}>
                  <h4 style={{ fontSize: '0.875rem', fontWeight: 800, color: 'var(--color-primary)', marginBottom: '0.35rem' }}>
                    {d.district}
                  </h4>
                  <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: '0.5rem' }}>
                    Total Grievances: <strong>{count}</strong>
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.35rem', fontSize: '0.6875rem', borderTop: '1px solid #e2e8f0', paddingTop: '0.35rem' }}>
                    <span style={{ color: '#d97706', fontWeight: 600 }}>Air: {d.air_count || 0}</span>
                    <span style={{ color: '#2563eb', fontWeight: 600 }}>Noise: {d.noise_count || 0}</span>
                    <span style={{ color: '#15803d', fontWeight: 600 }}>Resolved: {d.resolved_count || 0}</span>
                    <span style={{ color: '#b91c1c', fontWeight: 600 }}>High Sev: {d.high_severity_count || 0}</span>
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}

        {/* MODE 2: LOCATION PIN PICKER (FOR COMPLAINT SUBMISSION) */}
        {mode === 'picker' && (
          <>
            <LocationPickerHandler onSelectLocation={onLocationSelect} />
            {pickerLocation && pickerLocation.lat && pickerLocation.lon && (
              <Marker position={[pickerLocation.lat, pickerLocation.lon]}>
                <Popup>
                  <div style={{ fontSize: '0.8125rem' }}>
                    <strong>Selected Incident Location</strong>
                    <br />
                    Lat: {pickerLocation.lat}, Lon: {pickerLocation.lon}
                  </div>
                </Popup>
              </Marker>
            )}
          </>
        )}

        {/* MODE 3: EXACT LOCATION VIEW (FOR AUTHORIZED ADMIN OR CITIZEN OWN COMPLAINT) */}
        {mode === 'exact_view' && exactLocation && (
          <Marker position={[exactLocation.lat, exactLocation.lon]}>
            <Popup>
              <div style={{ fontSize: '0.8125rem' }}>
                <strong>{exactLocation.label || 'Incident Location'}</strong>
                <br />
                {exactLocation.address}
                <br />
                <span style={{ fontSize: '0.6875rem', color: '#64748b' }}>
                  ({exactLocation.lat}, {exactLocation.lon})
                </span>
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>

      {/* Map Legend Overlay */}
      {mode === 'aggregate' && (
        <div style={{
          position: 'absolute',
          bottom: '12px',
          right: '12px',
          backgroundColor: 'rgba(255, 255, 255, 0.92)',
          backdropFilter: 'blur(4px)',
          border: '1px solid var(--color-border)',
          borderRadius: '8px',
          padding: '0.5rem 0.75rem',
          fontSize: '0.6875rem',
          zIndex: 1000,
          boxShadow: '0 2px 4px rgba(0,0,0,0.08)'
        }}>
          <div style={{ fontWeight: 700, marginBottom: '0.25rem', color: 'var(--color-primary)' }}>District Density</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.2rem' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#d97706', display: 'inline-block' }} />
            <span>Predominant Air</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#2563eb', display: 'inline-block' }} />
            <span>Predominant Noise</span>
          </div>
        </div>
      )}
    </div>
  );
}
