import React, { useState, useEffect } from 'react';
import { ShieldAlert, RefreshCw, ChevronLeft, ChevronRight, FileText, Filter } from 'lucide-react';
import { adminApi } from '../api/client';
import { formatDateTime } from '../utils/dateUtils';

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [actionFilter, setActionFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchLogs = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.getAuditLogs(page, 20, actionFilter);
      setLogs(res.items || []);
      setTotal(res.total || 0);
    } catch (err) {
      setError(err.message || 'Failed to retrieve administrative audit logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [page, actionFilter]);

  const totalPages = Math.max(1, Math.ceil(total / 20));

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '3.5rem' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--color-primary)', textTransform: 'uppercase' }}>
              System Governance
            </span>
            <span style={{ fontSize: '0.6875rem', backgroundColor: '#f1f5f9', color: '#475569', fontWeight: 700, padding: '2px 8px', borderRadius: '9999px' }}>
              IMMUTABLE AUDIT TRAIL
            </span>
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--color-primary)' }}>
            Administrative Audit Ledger
          </h1>
          <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)' }}>
            Tamper-evident chronological record of all administrative status changes, prediction overrides, routing assignments, and security actions.
          </p>
        </div>

        <button onClick={fetchLogs} className="btn btn-secondary" style={{ padding: '0.5rem 0.85rem' }}>
          <RefreshCw size={14} /> Refresh Log
        </button>
      </div>

      {/* Filter strip */}
      <div className="card" style={{ padding: '1rem', marginBottom: '1.5rem', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Filter size={16} color="var(--color-text-subtle)" />
          <span style={{ fontSize: '0.8125rem', fontWeight: 600 }}>Filter by Audit Action:</span>
        </div>
        <select
          value={actionFilter}
          onChange={(e) => {
            setActionFilter(e.target.value);
            setPage(1);
          }}
          className="input-field"
          style={{ maxWidth: '320px', fontSize: '0.8125rem' }}
        >
          <option value="">All Administrative Actions</option>
          <option value="COMPLAINT_STATUS_UPDATED">COMPLAINT_STATUS_UPDATED</option>
          <option value="DEPARTMENT_ASSIGNMENT_CONFIRMED">DEPARTMENT_ASSIGNMENT_CONFIRMED</option>
          <option value="ML_PREDICTION_CORRECTED">ML_PREDICTION_CORRECTED</option>
          <option value="PRIORITY_OVERRIDDEN">PRIORITY_OVERRIDDEN</option>
          <option value="ADMIN_INVITATION_CREATED">ADMIN_INVITATION_CREATED</option>
          <option value="ADMIN_REGISTERED_VIA_INVITATION">ADMIN_REGISTERED_VIA_INVITATION</option>
          <option value="DEPARTMENT_CREATED">DEPARTMENT_CREATED</option>
          <option value="DEPARTMENT_UPDATED">DEPARTMENT_UPDATED</option>
        </select>
        {actionFilter && (
          <button
            onClick={() => setActionFilter('')}
            style={{ fontSize: '0.75rem', color: '#b91c1c', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}
          >
            Clear filter
          </button>
        )}
      </div>

      {/* Table */}
      {error && (
        <div style={{ backgroundColor: '#fee2e2', border: '1px solid #f87171', color: '#b91c1c', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.8125rem' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-subtle)' }}>
          Retrieving governance audit entries...
        </div>
      ) : logs.length === 0 ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
          <FileText size={32} color="var(--color-text-subtle)" style={{ margin: '0 auto 1rem', display: 'block' }} />
          <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--color-primary)' }}>No Audit Records Found</h3>
          <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)' }}>
            No administrative actions match the selected filter criteria.
          </p>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.8125rem' }}>
              <thead style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid var(--color-border)' }}>
                <tr>
                  <th style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>Timestamp (UTC)</th>
                  <th style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>Administrator Actor</th>
                  <th style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>Action</th>
                  <th style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>Entity</th>
                  <th style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>Stated Rationale / Notes</th>
                  <th style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>Delta (Old &rarr; New)</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '0.75rem 1rem', whiteSpace: 'nowrap', color: 'var(--color-text-subtle)', fontFamily: 'monospace', fontSize: '0.75rem' }}>
                      {formatDateTime(log.created_at)}
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <strong style={{ color: 'var(--color-primary)' }}>{log.actor_name}</strong>
                      <div style={{ fontSize: '0.6875rem', color: 'var(--color-text-subtle)' }}>Role: {log.actor_role}</div>
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <span style={{
                        display: 'inline-block',
                        fontSize: '0.6875rem',
                        fontWeight: 700,
                        fontFamily: 'monospace',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        backgroundColor: '#f1f5f9',
                        color: 'var(--color-text-main)'
                      }}>
                        {log.action}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem 1rem', whiteSpace: 'nowrap' }}>
                      <span style={{ color: 'var(--color-text-main)', fontWeight: 600 }}>{log.entity_type}</span>
                      <span style={{ fontSize: '0.6875rem', color: 'var(--color-text-subtle)', marginLeft: '4px' }}>#{log.entity_id}</span>
                    </td>
                    <td style={{ padding: '0.75rem 1rem', maxWidth: '240px', color: 'var(--color-text-secondary)' }}>
                      {log.reason || '—'}
                    </td>
                    <td style={{ padding: '0.75rem 1rem', fontFamily: 'monospace', fontSize: '0.6875rem', color: 'var(--color-text-subtle)', maxWidth: '260px' }}>
                      {log.new_values ? (
                        <div style={{ whiteSpace: 'pre-wrap', maxHeight: '60px', overflowY: 'auto' }}>
                          {JSON.stringify(log.new_values)}
                        </div>
                      ) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', borderTop: '1px solid var(--color-border)', backgroundColor: '#fcfbf7' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
              Page <strong>{page}</strong> of <strong>{totalPages}</strong> ({total} entries recorded)
            </span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="btn btn-secondary"
                style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem', opacity: page <= 1 ? 0.5 : 1 }}
              >
                <ChevronLeft size={14} /> Previous
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
                className="btn btn-secondary"
                style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem', opacity: page >= totalPages ? 0.5 : 1 }}
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
