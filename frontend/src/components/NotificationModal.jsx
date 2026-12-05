import React, { useState, useEffect, useRef } from 'react';
import { Bell, Check, ExternalLink, X, Trash2, Clock, CheckCheck, Inbox } from 'lucide-react';
import { Link } from 'react-router-dom';
import { notificationApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatComplaintDateTime, formatRelativeTime } from '../utils/dateUtils';

export default function NotificationModal() {
  const { isAuthenticated, user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [activeTab, setActiveTab] = useState('unread'); // 'unread' (New) or 'history'
  const [isClearing, setIsClearing] = useState(false);
  const modalRef = useRef(null);

  const fetchNotifs = async () => {
    if (!isAuthenticated) return;
    try {
      const data = await notificationApi.getAll();
      setNotifications(data || []);
    } catch (e) {
      console.error('Failed to load notifications', e);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchNotifs();
      const interval = setInterval(fetchNotifs, 10000); // 10s auto-refresh
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const unreadList = notifications.filter((n) => !n.is_read);
  const historyList = notifications.filter((n) => n.is_read);
  const unreadCount = unreadList.length;

  const handleMarkRead = async (id, e) => {
    if (e) e.stopPropagation();
    try {
      await notificationApi.markRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
    } catch (err) {
      console.error('Failed to mark read', err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationApi.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } catch (err) {
      console.error('Failed to mark all read', err);
    }
  };

  const handleClearHistory = async () => {
    setIsClearing(true);
    try {
      await notificationApi.clearHistory();
      setNotifications((prev) => prev.filter((n) => !n.is_read));
    } catch (err) {
      console.error('Failed to clear history', err);
    } finally {
      setIsClearing(false);
    }
  };

  const handleDeleteSingle = async (id, e) => {
    if (e) e.stopPropagation();
    try {
      await notificationApi.delete(id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    } catch (err) {
      console.error('Failed to delete notification', err);
    }
  };

  if (!isAuthenticated) return null;

  return (
    <div style={{ position: 'relative' }} ref={modalRef}>
      {/* Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="btn btn-secondary"
        style={{
          padding: '0.45rem',
          borderRadius: '50%',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.2s ease'
        }}
        title="Notifications"
        aria-label="Notifications"
      >
        <Bell size={18} color="var(--color-primary)" />
        {unreadCount > 0 && (
          <span
            style={{
              position: 'absolute',
              top: '-2px',
              right: '-2px',
              minWidth: '18px',
              height: '18px',
              padding: '0 4px',
              backgroundColor: '#ef4444',
              color: '#ffffff',
              borderRadius: '999px',
              fontSize: '0.6875rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '2px solid #ffffff',
              boxShadow: '0 2px 4px rgba(239, 68, 68, 0.35)',
              animation: 'pulseGlow 2s infinite'
            }}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Dropdown Panel */}
      {isOpen && (
        <div
          className="notification-dropdown-panel"
          style={{
            position: 'absolute',
            right: 0,
            top: '46px',
            width: '380px',
            maxWidth: '92vw',
            backgroundColor: '#ffffff',
            border: '1px solid var(--color-border)',
            borderRadius: '14px',
            boxShadow: '0 12px 32px -4px rgba(0,0,0,0.16), 0 4px 12px rgba(0,0,0,0.06)',
            padding: '1rem',
            zIndex: 1000,
            animation: 'slideUpFade 0.2s ease-out'
          }}
        >
          {/* Header */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '0.75rem',
              paddingBottom: '0.625rem',
              borderBottom: '1px solid var(--color-border)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h4 style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--color-primary)', margin: 0 }}>
                Notifications
              </h4>
              {unreadCount > 0 && (
                <span
                  style={{
                    fontSize: '0.6875rem',
                    backgroundColor: '#fee2e2',
                    color: '#b91c1c',
                    padding: '1px 7px',
                    borderRadius: '10px',
                    fontWeight: 700
                  }}
                >
                  {unreadCount} new
                </span>
              )}
            </div>
            <button
              onClick={() => setIsOpen(false)}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--color-text-subtle)',
                cursor: 'pointer',
                padding: '4px',
                borderRadius: '4px',
                display: 'flex',
                alignItems: 'center'
              }}
              title="Close"
            >
              <X size={16} />
            </button>
          </div>

          {/* Tabs: "New" vs "History" */}
          <div
            style={{
              display: 'flex',
              gap: '4px',
              backgroundColor: '#f1f5f9',
              padding: '3px',
              borderRadius: '8px',
              marginBottom: '0.75rem'
            }}
          >
            <button
              onClick={() => setActiveTab('unread')}
              style={{
                flex: 1,
                border: 'none',
                background: activeTab === 'unread' ? '#ffffff' : 'transparent',
                color: activeTab === 'unread' ? 'var(--color-primary)' : 'var(--color-text-subtle)',
                fontWeight: activeTab === 'unread' ? 700 : 500,
                fontSize: '0.8125rem',
                padding: '6px 8px',
                borderRadius: '6px',
                cursor: 'pointer',
                boxShadow: activeTab === 'unread' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                transition: 'all 0.15s ease',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px'
              }}
            >
              <span>New</span>
              {unreadCount > 0 && (
                <span
                  style={{
                    backgroundColor: '#ef4444',
                    color: '#ffffff',
                    fontSize: '0.625rem',
                    padding: '0 5px',
                    borderRadius: '999px',
                    fontWeight: 700
                  }}
                >
                  {unreadCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('history')}
              style={{
                flex: 1,
                border: 'none',
                background: activeTab === 'history' ? '#ffffff' : 'transparent',
                color: activeTab === 'history' ? 'var(--color-primary)' : 'var(--color-text-subtle)',
                fontWeight: activeTab === 'history' ? 700 : 500,
                fontSize: '0.8125rem',
                padding: '6px 8px',
                borderRadius: '6px',
                cursor: 'pointer',
                boxShadow: activeTab === 'history' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                transition: 'all 0.15s ease',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px'
              }}
            >
              <span>History</span>
              <span
                style={{
                  backgroundColor: '#e2e8f0',
                  color: '#475569',
                  fontSize: '0.625rem',
                  padding: '0 5px',
                  borderRadius: '999px',
                  fontWeight: 600
                }}
              >
                {historyList.length}
              </span>
            </button>
          </div>

          {/* Quick Action Bar */}
          {activeTab === 'unread' && unreadCount > 0 && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                marginBottom: '0.5rem',
                padding: '0 2px'
              }}
            >
              <button
                onClick={handleMarkAllRead}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--color-primary)',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '2px 4px'
                }}
              >
                <CheckCheck size={14} /> Mark all as seen
              </button>
            </div>
          )}

          {activeTab === 'history' && historyList.length > 0 && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '0.5rem',
                padding: '0 2px'
              }}
            >
              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)' }}>
                Previously seen alerts
              </span>
              <button
                onClick={handleClearHistory}
                disabled={isClearing}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#dc2626',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  cursor: isClearing ? 'wait' : 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '2px 4px'
                }}
              >
                <Trash2 size={13} /> {isClearing ? 'Clearing...' : 'Clear history'}
              </button>
            </div>
          )}

          {/* Notification List Container */}
          <div
            style={{
              maxHeight: '340px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem',
              paddingRight: '2px'
            }}
          >
            {activeTab === 'unread' ? (
              unreadList.length === 0 ? (
                <div
                  style={{
                    textAlign: 'center',
                    padding: '2rem 1rem',
                    color: 'var(--color-text-subtle)'
                  }}
                >
                  <div
                    style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '50%',
                      backgroundColor: '#f0fdf4',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 0.75rem auto',
                      color: '#16a34a'
                    }}
                  >
                    <Check size={22} />
                  </div>
                  <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-main)', margin: '0 0 0.25rem 0' }}>
                    All caught up!
                  </p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', margin: 0 }}>
                    No unread notifications. Seen alerts are kept in History.
                  </p>
                </div>
              ) : (
                unreadList.map((n) => {
                  const timeInfo = formatComplaintDateTime(n.created_at);
                  const relTime = formatRelativeTime(n.created_at);
                  const isComplaintAlert = n.type === 'new_complaint' || n.complaint_id;

                  return (
                    <div
                      key={n.id}
                      style={{
                        backgroundColor: '#ffffff',
                        border: '1px solid #bbf7d0',
                        borderLeft: '4px solid var(--color-primary)',
                        borderRadius: '8px',
                        padding: '0.75rem',
                        fontSize: '0.8125rem',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
                        transition: 'all 0.2s ease',
                        animation: 'fadeIn 0.25s ease'
                      }}
                    >
                      {/* Card Header */}
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          marginBottom: '0.35rem',
                          gap: '8px'
                        }}
                      >
                        <span style={{ fontWeight: 700, color: 'var(--color-text-main)', lineHeight: '1.3' }}>
                          {n.title}
                        </span>
                        <button
                          onClick={(e) => handleMarkRead(n.id, e)}
                          className="btn-mark-seen"
                          style={{
                            background: '#f0fdf4',
                            border: '1px solid #bbf7d0',
                            borderRadius: '4px',
                            color: '#15803d',
                            padding: '2px 6px',
                            fontSize: '0.6875rem',
                            fontWeight: 600,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '3px',
                            cursor: 'pointer',
                            flexShrink: 0,
                            transition: 'all 0.15s ease'
                          }}
                          title="Mark seen (moves to history)"
                        >
                          <Check size={12} /> Seen
                        </button>
                      </div>

                      {/* Message Body */}
                      <p
                        style={{
                          color: 'var(--color-text-secondary)',
                          marginBottom: '0.5rem',
                          lineHeight: '1.4',
                          fontSize: '0.78125rem'
                        }}
                      >
                        {n.message}
                      </p>

                      {/* Card Footer: Timestamp & Action */}
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          paddingTop: '0.35rem',
                          borderTop: '1px dashed #e2e8f0',
                          fontSize: '0.6875rem',
                          color: 'var(--color-text-subtle)'
                        }}
                      >
                        <span
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}
                          title={timeInfo.fullFormatted}
                        >
                          <Clock size={11} /> {timeInfo.dateStr} • {timeInfo.timeStr}
                          {relTime && ` (${relTime})`}
                        </span>

                        {n.complaint_id && (
                          <Link
                            to={
                              user?.role === 'admin' || user?.role === 'superadmin'
                                ? `/admin/complaints/${n.complaint_id}`
                                : `/citizen/complaints/${n.complaint_id}`
                            }
                            onClick={() => {
                              handleMarkRead(n.id);
                              setIsOpen(false);
                            }}
                            style={{
                              color: 'var(--color-primary)',
                              fontWeight: 700,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '3px',
                              textDecoration: 'none'
                            }}
                          >
                            View Details <ExternalLink size={10} />
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })
              )
            ) : historyList.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '2rem 1rem',
                  color: 'var(--color-text-subtle)'
                }}
              >
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '50%',
                    backgroundColor: '#f1f5f9',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 0.75rem auto',
                    color: '#64748b'
                  }}
                >
                  <Inbox size={20} />
                </div>
                <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-main)', margin: '0 0 0.25rem 0' }}>
                  No history yet
                </p>
                <p style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', margin: 0 }}>
                  Notifications you have seen will appear here.
                </p>
              </div>
            ) : (
              historyList.map((n) => {
                const timeInfo = formatComplaintDateTime(n.created_at);
                const relTime = formatRelativeTime(n.created_at);

                return (
                  <div
                    key={n.id}
                    style={{
                      backgroundColor: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      borderLeft: '3px solid #94a3b8',
                      borderRadius: '8px',
                      padding: '0.625rem 0.75rem',
                      fontSize: '0.78125rem',
                      opacity: 0.9,
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        marginBottom: '0.25rem'
                      }}
                    >
                      <span style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>{n.title}</span>
                      <button
                        onClick={(e) => handleDeleteSingle(n.id, e)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#94a3b8',
                          cursor: 'pointer',
                          padding: '2px',
                          display: 'inline-flex',
                          alignItems: 'center'
                        }}
                        title="Delete from history"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>

                    <p style={{ color: 'var(--color-text-secondary)', marginBottom: '0.35rem', lineHeight: '1.4' }}>
                      {n.message}
                    </p>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: '0.6875rem',
                        color: 'var(--color-text-subtle)',
                        marginTop: '0.25rem',
                        paddingTop: '0.25rem',
                        borderTop: '1px solid #e2e8f0'
                      }}
                    >
                      <span title={timeInfo.fullFormatted}>
                        {timeInfo.dateStr} • {timeInfo.timeStr}
                        {relTime && ` (${relTime})`}
                      </span>

                      {n.complaint_id && (
                        <Link
                          to={
                            user?.role === 'admin' || user?.role === 'superadmin'
                              ? `/admin/complaints/${n.complaint_id}`
                              : `/citizen/complaints/${n.complaint_id}`
                          }
                          onClick={() => setIsOpen(false)}
                          style={{
                            color: 'var(--color-primary)',
                            fontWeight: 600,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '3px',
                            textDecoration: 'none'
                          }}
                        >
                          View <ExternalLink size={10} />
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
