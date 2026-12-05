import React, { useState, useEffect } from 'react';
import { Building2, Plus, CheckCircle2, XCircle, Search, RefreshCw, Mail, Phone, MapPin } from 'lucide-react';
import { adminApi } from '../api/client';

export default function AdminDepartmentsPage() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // New Department Form State
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    district: 'Statewide',
    jurisdiction_level: 'district',
    contact_email: '',
    contact_phone: '',
    handles_air: true,
    handles_noise: true,
    is_active: true
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchDepartments = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminApi.getDepartments();
      setDepartments(data || []);
    } catch (err) {
      setError(err.message || 'Failed to load Maharashtra departments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleToggleStatus = async (dept) => {
    const updatedStatus = !dept.is_active;
    try {
      await adminApi.updateDepartment(dept.id, { is_active: updatedStatus });
      setSuccessMsg(`Department '${dept.name}' set to ${updatedStatus ? 'Active' : 'Inactive'}.`);
      fetchDepartments();
    } catch (err) {
      alert(`Failed to update department status: ${err.message}`);
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.code.trim()) {
      alert('Department Name and Unique Code are required.');
      return;
    }

    setSubmitting(true);
    try {
      await adminApi.createDepartment(formData);
      setShowAddModal(false);
      setSuccessMsg(`Department '${formData.name}' created successfully.`);
      setFormData({
        name: '',
        code: '',
        district: 'Statewide',
        jurisdiction_level: 'district',
        contact_email: '',
        contact_phone: '',
        handles_air: true,
        handles_noise: true,
        is_active: true
      });
      fetchDepartments();
    } catch (err) {
      alert(`Error creating department: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = departments.filter((d) =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.code.toLowerCase().includes(search.toLowerCase()) ||
    d.district.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '3.5rem' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--color-primary)', textTransform: 'uppercase' }}>
              Jurisdictional Routing Registry
            </span>
            <span style={{ fontSize: '0.6875rem', backgroundColor: '#dcfce7', color: '#166534', fontWeight: 700, padding: '2px 8px', borderRadius: '9999px' }}>
              {departments.length} AUTHORITIES
            </span>
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--color-primary)' }}>
            Maharashtra Environmental Authorities &amp; Departments
          </h1>
          <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)' }}>
            Manage municipal corporations, MPCB regional offices, and police squads designated for complaint assignment.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button onClick={fetchDepartments} className="btn btn-secondary" style={{ padding: '0.5rem 0.85rem' }}>
            <RefreshCw size={14} /> Refresh
          </button>
          <button onClick={() => setShowAddModal(true)} className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>
            <Plus size={14} /> Register Department
          </button>
        </div>
      </div>

      {successMsg && (
        <div style={{ backgroundColor: '#dcfce7', border: '1px solid #86efac', color: '#166534', padding: '0.85rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.8125rem' }}>
          {successMsg}
        </div>
      )}

      {/* Search Input */}
      <div className="card" style={{ padding: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Search size={16} color="var(--color-text-subtle)" />
          <input
            type="text"
            placeholder="Search by department name, code, or district..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field"
            style={{ fontSize: '0.8125rem' }}
          />
        </div>
      </div>

      {/* Department Cards Grid */}
      {loading ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-subtle)' }}>
          Retrieving registered Maharashtra authorities...
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
          {filtered.map((d) => (
            <div
              key={d.id}
              className="card"
              style={{
                borderLeft: `4px solid ${d.is_active ? 'var(--color-primary)' : '#94a3b8'}`,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '1.25rem'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.6875rem', fontWeight: 800, color: 'var(--color-text-subtle)', textTransform: 'uppercase', fontFamily: 'monospace' }}>
                    {d.code}
                  </span>
                  <span style={{
                    fontSize: '0.6875rem',
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: '9999px',
                    backgroundColor: d.is_active ? '#dcfce7' : '#f1f5f9',
                    color: d.is_active ? '#166534' : '#64748b'
                  }}>
                    {d.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.0625rem', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '0.5rem' }}>
                  {d.name}
                </h3>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: '0.75rem' }}>
                  <MapPin size={13} color="var(--color-primary)" />
                  <span>District: <strong>{d.district}</strong> ({d.jurisdiction_level})</span>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.85rem' }}>
                  {d.handles_air && (
                    <span style={{ fontSize: '0.6875rem', backgroundColor: 'var(--color-air-bg)', color: '#92400e', fontWeight: 700, padding: '2px 6px', borderRadius: '4px' }}>
                      Air Pollution
                    </span>
                  )}
                  {d.handles_noise && (
                    <span style={{ fontSize: '0.6875rem', backgroundColor: 'var(--color-noise-bg)', color: '#1e40af', fontWeight: 700, padding: '2px 6px', borderRadius: '4px' }}>
                      Noise Pollution
                    </span>
                  )}
                </div>

                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  {d.contact_email && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Mail size={12} /> {d.contact_email}
                    </div>
                  )}
                  {d.contact_phone && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Phone size={12} /> {d.contact_phone}
                    </div>
                  )}
                </div>
              </div>

              <div style={{ marginTop: '1.25rem', paddingTop: '0.75rem', borderTop: '1px solid var(--color-border)', display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  onClick={() => handleToggleStatus(d)}
                  className="btn btn-secondary"
                  style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem' }}
                >
                  {d.is_active ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal: Register Department */}
      {showAddModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem'
        }}>
          <div className="card" style={{ maxWidth: '520px', width: '100%', padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--color-primary)', marginBottom: '0.5rem' }}>
              Register Environmental Authority
            </h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', marginBottom: '1.25rem' }}>
              Add a regional municipal corporation, MPCB division, or police authority to receive grievances.
            </p>

            <form onSubmit={handleAddSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '4px' }}>Department Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Nashik Municipal Corporation"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '4px' }}>Unique Code *</label>
                  <input
                    type="text"
                    placeholder="e.g. NMC_ENV"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    className="input-field"
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '4px' }}>Jurisdiction District</label>
                  <input
                    type="text"
                    placeholder="e.g. Nashik or Statewide"
                    value={formData.district}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '4px' }}>Jurisdiction Level</label>
                  <select
                    value={formData.jurisdiction_level}
                    onChange={(e) => setFormData({ ...formData, jurisdiction_level: e.target.value })}
                    className="input-field"
                  >
                    <option value="state">Statewide (MPCB HQ)</option>
                    <option value="district">District Level</option>
                    <option value="municipal">Municipal Corporation</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '4px' }}>Contact Email</label>
                  <input
                    type="email"
                    placeholder="env@nmc.gov.in"
                    value={formData.contact_email}
                    onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '4px' }}>Contact Phone</label>
                  <input
                    type="text"
                    placeholder="0253-2575631"
                    value={formData.contact_phone}
                    onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.25rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8125rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={formData.handles_air}
                    onChange={(e) => setFormData({ ...formData, handles_air: e.target.checked })}
                  />
                  Handles Air Pollution
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8125rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={formData.handles_noise}
                    onChange={(e) => setFormData({ ...formData, handles_noise: e.target.checked })}
                  />
                  Handles Noise Pollution
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary"
                >
                  {submitting ? 'Registering...' : 'Register Authority'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
