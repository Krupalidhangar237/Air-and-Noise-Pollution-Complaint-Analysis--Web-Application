import React, { useState, useEffect } from 'react';
import { Mail, Plus, Copy, Check, ShieldCheck, Clock, AlertTriangle, RefreshCw } from 'lucide-react';
import { authApi, adminApi } from '../api/client';

export default function AdminInvitationsPage() {
  const [email, setEmail] = useState('');
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [createdInvite, setCreatedInvite] = useState(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const fetchInvitations = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getInvitations();
      setInvitations(data || []);
    } catch (err) {
      setError(err.message || 'Failed to load administrator invitations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvitations();
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    setGenerating(true);
    setError('');
    setCreatedInvite(null);
    try {
      const res = await authApi.inviteAdmin(email.trim());
      setCreatedInvite(res);
      setEmail('');
      fetchInvitations();
    } catch (err) {
      setError(err.message || 'Failed to generate invitation.');
    } finally {
      setGenerating(false);
    }
  };

  const copyToClipboard = (token) => {
    const registrationUrl = `${window.location.origin}/admin/register?token=${token}`;
    navigator.clipboard.writeText(registrationUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '3.5rem' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--color-primary)', textTransform: 'uppercase' }}>
              Security &amp; Access Control
            </span>
            <span style={{ fontSize: '0.6875rem', backgroundColor: '#eff6ff', color: '#1e40af', fontWeight: 700, padding: '2px 8px', borderRadius: '9999px' }}>
              INVITATION-ONLY POLICY
            </span>
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--color-primary)' }}>
            Administrator &amp; Officer Invitations
          </h1>
          <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)' }}>
            Issue single-use, time-limited cryptographic tokens to onboard municipal officials and environmental inspectors.
          </p>
        </div>

        <button onClick={fetchInvitations} className="btn btn-secondary" style={{ padding: '0.5rem 0.85rem' }}>
          <RefreshCw size={14} /> Refresh List
        </button>
      </div>

      {/* Security Advisory */}
      <div style={{ backgroundColor: '#fcfbf7', border: '1px solid var(--color-border)', borderRadius: '10px', padding: '1rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <ShieldCheck size={24} color="var(--color-primary)" style={{ flexShrink: 0 }} />
        <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', margin: 0 }}>
          <strong>Zero Public Self-Registration:</strong> In compliance with statutory cybersecurity guidelines, public administrator registration is strictly forbidden. An administrator account can only be provisioned with an authorized, single-use token issued from this screen.
        </p>
      </div>

      {/* Invitation Generator Card */}
      <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '0.5rem' }}>
          Generate New Officer Invitation
        </h3>
        <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', marginBottom: '1rem' }}>
          Enter the official government or departmental email of the officer to invite.
        </p>

        <form onSubmit={handleGenerate} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', maxWidth: '640px' }}>
          <div style={{ flex: '1 1 300px', display: 'flex', alignItems: 'center', position: 'relative' }}>
            <Mail size={16} color="var(--color-text-subtle)" style={{ position: 'absolute', left: '12px' }} />
            <input
              type="email"
              placeholder="officer@mpcb.gov.in or officer@pmc.gov.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
              style={{ paddingLeft: '2.25rem', fontSize: '0.8125rem' }}
              required
            />
          </div>
          <button
            type="submit"
            disabled={generating}
            className="btn btn-primary"
            style={{ padding: '0.65rem 1.25rem' }}
          >
            {generating ? 'Generating Token...' : 'Issue Invitation'}
          </button>
        </form>

        {error && (
          <div style={{ backgroundColor: '#fee2e2', border: '1px solid #f87171', color: '#b91c1c', padding: '0.75rem', borderRadius: '8px', marginTop: '1rem', fontSize: '0.8125rem' }}>
            {error}
          </div>
        )}

        {/* Newly created invite callout */}
        {createdInvite && (
          <div style={{ marginTop: '1.25rem', backgroundColor: '#dcfce7', border: '1px solid #86efac', padding: '1rem', borderRadius: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <Check size={16} color="#166534" />
              <strong style={{ fontSize: '0.875rem', color: '#166534' }}>
                Invitation Token Successfully Generated for {createdInvite.email}!
              </strong>
            </div>
            <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-main)', marginBottom: '0.75rem' }}>
              Share this single-use registration URL with the officer. It will expire in 7 days:
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: '#ffffff', padding: '0.5rem 0.75rem', borderRadius: '6px', border: '1px solid #bbf7d0' }}>
              <input
                type="text"
                readOnly
                value={`${window.location.origin}/admin/register?token=${createdInvite.invitation_token}`}
                style={{ flex: 1, border: 'none', background: 'none', fontSize: '0.75rem', fontFamily: 'monospace', outline: 'none' }}
              />
              <button
                type="button"
                onClick={() => copyToClipboard(createdInvite.invitation_token)}
                className="btn btn-secondary"
                style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem' }}
              >
                {copied ? <Check size={12} color="#166534" /> : <Copy size={12} />}
                {copied ? 'Copied URL!' : 'Copy Link'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Invitations Ledger */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--color-border)', backgroundColor: '#fcfbf7' }}>
          <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--color-primary)', margin: 0 }}>
            Issued Invitations History
          </h3>
        </div>

        {loading ? (
          <div style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--color-text-subtle)' }}>
            Retrieving invitations ledger...
          </div>
        ) : invitations.length === 0 ? (
          <div style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--color-text-secondary)', fontSize: '0.8125rem' }}>
            No invitations have been issued yet.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.8125rem' }}>
              <thead style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid var(--color-border)' }}>
                <tr>
                  <th style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>Invited Officer Email</th>
                  <th style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>Status</th>
                  <th style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>Issued By</th>
                  <th style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>Issued At</th>
                  <th style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>Expires At</th>
                  <th style={{ padding: '0.75rem 1rem', fontWeight: 700, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {invitations.map((inv) => {
                  const isExpired = new Date(inv.expires_at) < new Date();
                  return (
                    <tr key={inv.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                        {inv.email}
                      </td>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        {inv.is_used ? (
                          <span style={{ fontSize: '0.6875rem', backgroundColor: '#f1f5f9', color: '#475569', fontWeight: 700, padding: '2px 8px', borderRadius: '9999px' }}>
                            Redeemed
                          </span>
                        ) : isExpired ? (
                          <span style={{ fontSize: '0.6875rem', backgroundColor: '#fee2e2', color: '#b91c1c', fontWeight: 700, padding: '2px 8px', borderRadius: '9999px' }}>
                            Expired
                          </span>
                        ) : (
                          <span style={{ fontSize: '0.6875rem', backgroundColor: '#dcfce7', color: '#166534', fontWeight: 700, padding: '2px 8px', borderRadius: '9999px' }}>
                            Active (Valid)
                          </span>
                        )}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', color: 'var(--color-text-secondary)' }}>
                        {inv.invited_by}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', color: 'var(--color-text-subtle)' }}>
                        {inv.created_at ? new Date(inv.created_at).toLocaleDateString() : '—'}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', color: 'var(--color-text-subtle)' }}>
                        {inv.expires_at ? new Date(inv.expires_at).toLocaleDateString() : '—'}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                        {!inv.is_used && !isExpired && (
                          <button
                            onClick={() => copyToClipboard(inv.invitation_token)}
                            className="btn btn-secondary"
                            style={{ padding: '0.25rem 0.5rem', fontSize: '0.6875rem' }}
                          >
                            Copy Link
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
