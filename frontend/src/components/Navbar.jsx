import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Shield, MapPin, Send, History, BarChart3, LogOut,
  User, Menu, X, BookOpen, Layers, ChevronDown, Building2, UserPlus
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import NotificationModal from './NotificationModal';
import LogoutConfirmModal from './LogoutConfirmModal';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, isCitizen, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [manageDropdownOpen, setManageDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setManageDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const confirmLogout = () => {
    setShowLogoutModal(false);
    logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <header style={{
        backgroundColor: '#ffffff',
        borderBottom: '1px solid var(--color-border)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
      }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '68px' }}>
          
          {/* Brand */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', textDecoration: 'none' }}>
            <div style={{
              backgroundColor: 'var(--color-primary)',
              color: '#ffffff',
              padding: '0.5rem',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 4px rgba(27, 67, 50, 0.2)'
            }}>
              <Shield size={22} />
            </div>
            <div>
              <span style={{ fontWeight: 800, fontSize: '1.125rem', color: 'var(--color-primary)', display: 'block', lineHeight: 1.1, letterSpacing: '-0.02em' }}>
                ParyavaranX
              </span>
              <span style={{ fontSize: '0.6875rem', fontWeight: 600, color: 'var(--color-accent-dark)', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                Environmental Grievance Portal
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav style={{ display: 'none', gap: '0.375rem', alignItems: 'center' }} className="desktop-nav">
            
            {/* Citizen & Public Links */}
            {!isAdmin && (
              <>
                <Link
                  to="/"
                  className={`btn ${isActive('/') ? 'btn-sage' : 'btn-secondary'}`}
                  style={{ padding: '0.45rem 0.8rem', fontSize: '0.8125rem', height: '36px', display: 'inline-flex', alignItems: 'center' }}
                >
                  Home
                </Link>
                <Link
                  to="/public-map"
                  className={`btn ${isActive('/public-map') ? 'btn-sage' : 'btn-secondary'}`}
                  style={{ padding: '0.45rem 0.8rem', fontSize: '0.8125rem', height: '36px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                >
                  <MapPin size={14} /> Public Map
                </Link>
                <Link
                  to="/recommendations"
                  className={`btn ${isActive('/recommendations') ? 'btn-sage' : 'btn-secondary'}`}
                  style={{ padding: '0.45rem 0.8rem', fontSize: '0.8125rem', height: '36px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                >
                  <BookOpen size={14} /> Guidelines
                </Link>
              </>
            )}

            {/* Citizen Specific Actions */}
            {isCitizen && (
              <>
                <Link
                  to="/citizen/submit"
                  className={`btn ${isActive('/citizen/submit') ? 'btn-primary' : 'btn-sage'}`}
                  style={{ padding: '0.45rem 0.9rem', fontSize: '0.8125rem', height: '36px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                >
                  <Send size={14} /> Submit Complaint
                </Link>
                <Link
                  to="/citizen/dashboard"
                  className={`btn ${isActive('/citizen/dashboard') ? 'btn-sage' : 'btn-secondary'}`}
                  style={{ padding: '0.45rem 0.8rem', fontSize: '0.8125rem', height: '36px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                >
                  <History size={14} /> My Complaints
                </Link>
              </>
            )}

            {/* Admin Specific Links */}
            {isAdmin && (
              <>
                <Link
                  to="/admin/complaints"
                  className={`btn ${isActive('/admin/complaints') ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ padding: '0.45rem 0.85rem', fontSize: '0.8125rem', height: '36px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                >
                  <Layers size={14} /> Complaints
                </Link>
                <Link
                  to="/admin/powerbi"
                  className={`btn ${isActive('/admin/powerbi') ? 'btn-sage' : 'btn-secondary'}`}
                  style={{ padding: '0.45rem 0.85rem', fontSize: '0.8125rem', height: '36px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                >
                  <BarChart3 size={14} /> Analytics
                </Link>
                <Link
                  to="/admin/dashboard"
                  className={`btn ${isActive('/admin/dashboard') ? 'btn-sage' : 'btn-secondary'}`}
                  style={{ padding: '0.45rem 0.85rem', fontSize: '0.8125rem', height: '36px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                >
                  Overview
                </Link>

                {/* Manage Dropdown */}
                <div style={{ position: 'relative' }} ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setManageDropdownOpen(!manageDropdownOpen)}
                    className="btn btn-secondary"
                    style={{ padding: '0.45rem 0.75rem', fontSize: '0.8125rem', height: '36px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    Manage <ChevronDown size={14} />
                  </button>

                  {manageDropdownOpen && (
                    <div style={{
                      position: 'absolute',
                      top: 'calc(100% + 4px)',
                      right: 0,
                      backgroundColor: '#ffffff',
                      border: '1px solid var(--color-border)',
                      borderRadius: '8px',
                      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                      padding: '0.5rem',
                      minWidth: '180px',
                      zIndex: 60,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '2px'
                    }}>
                      <Link
                        to="/admin/departments"
                        onClick={() => setManageDropdownOpen(false)}
                        style={{ padding: '0.5rem 0.75rem', fontSize: '0.8125rem', color: 'var(--color-text-main)', textDecoration: 'none', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <Building2 size={14} color="var(--color-primary)" /> Authorities
                      </Link>
                      <Link
                        to="/admin/invitations"
                        onClick={() => setManageDropdownOpen(false)}
                        style={{ padding: '0.5rem 0.75rem', fontSize: '0.8125rem', color: 'var(--color-text-main)', textDecoration: 'none', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <UserPlus size={14} color="var(--color-primary)" /> Admin Invites
                      </Link>
                      <div style={{ height: '1px', backgroundColor: 'var(--color-border)', margin: '4px 0' }} />
                      <Link
                        to="/public-map"
                        onClick={() => setManageDropdownOpen(false)}
                        style={{ padding: '0.5rem 0.75rem', fontSize: '0.8125rem', color: 'var(--color-text-main)', textDecoration: 'none', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <MapPin size={14} color="var(--color-primary)" /> Public Map View
                      </Link>
                    </div>
                  )}
                </div>
              </>
            )}
          </nav>

          {/* User Actions & Auth Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <NotificationModal />

            {isAuthenticated ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Link
                  to={isAdmin ? '/admin/dashboard' : '/citizen/profile'}
                  className="btn btn-secondary"
                  style={{ padding: '0.45rem 0.75rem', fontSize: '0.8125rem', height: '36px', gap: '0.35rem', display: 'inline-flex', alignItems: 'center' }}
                >
                  <User size={14} />
                  <span>{user.full_name?.split(' ')[0]}</span>
                  <span style={{
                    fontSize: '9px',
                    fontWeight: 700,
                    backgroundColor: isAdmin ? '#fef3c7' : '#dcfce7',
                    color: isAdmin ? '#92400e' : '#166534',
                    padding: '2px 5px',
                    borderRadius: '4px',
                    textTransform: 'uppercase'
                  }}>
                    {user.role}
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={() => setShowLogoutModal(true)}
                  className="btn btn-secondary"
                  style={{ padding: '0.45rem', height: '36px', width: '36px', color: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  title="Sign Out"
                  aria-label="Log Out"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '0.375rem' }}>
                <Link to="/login" className="btn btn-secondary" style={{ padding: '0.45rem 0.85rem', fontSize: '0.8125rem', height: '36px', display: 'inline-flex', alignItems: 'center' }}>
                  Sign In
                </Link>
                <Link to="/register" className="btn btn-primary" style={{ padding: '0.45rem 0.85rem', fontSize: '0.8125rem', height: '36px', display: 'inline-flex', alignItems: 'center' }}>
                  Register
                </Link>
              </div>
            )}

            {/* Mobile hamburger button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="btn btn-secondary mobile-menu-btn"
              style={{ padding: '0.45rem', height: '36px', width: '36px', display: 'none', alignItems: 'center', justifyContent: 'center' }}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div style={{
            backgroundColor: '#ffffff',
            borderBottom: '1px solid var(--color-border)',
            padding: '1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem'
          }}>
            <Link to="/" onClick={() => setMobileMenuOpen(false)} style={{ padding: '0.5rem', fontWeight: 600 }}>Home</Link>
            <Link to="/public-map" onClick={() => setMobileMenuOpen(false)} style={{ padding: '0.5rem', fontWeight: 600 }}>Public Pollution Map</Link>
            <Link to="/recommendations" onClick={() => setMobileMenuOpen(false)} style={{ padding: '0.5rem', fontWeight: 600 }}>Guidelines</Link>
            <Link to="/about" onClick={() => setMobileMenuOpen(false)} style={{ padding: '0.5rem', fontWeight: 600 }}>About Platform</Link>
            {isCitizen && (
              <>
                <Link to="/citizen/submit" onClick={() => setMobileMenuOpen(false)} style={{ padding: '0.5rem', fontWeight: 600, color: 'var(--color-primary)' }}>Submit Complaint</Link>
                <Link to="/citizen/dashboard" onClick={() => setMobileMenuOpen(false)} style={{ padding: '0.5rem', fontWeight: 600 }}>My Complaints</Link>
              </>
            )}
            {isAdmin && (
              <>
                <Link to="/admin/complaints" onClick={() => setMobileMenuOpen(false)} style={{ padding: '0.5rem', fontWeight: 600, color: 'var(--color-primary)' }}>Complaints Ledger</Link>
                <Link to="/admin/powerbi" onClick={() => setMobileMenuOpen(false)} style={{ padding: '0.5rem', fontWeight: 600 }}>Analytics</Link>
                <Link to="/admin/dashboard" onClick={() => setMobileMenuOpen(false)} style={{ padding: '0.5rem', fontWeight: 600 }}>Overview</Link>
                <Link to="/admin/departments" onClick={() => setMobileMenuOpen(false)} style={{ padding: '0.5rem', fontWeight: 600 }}>Authorities</Link>
                <Link to="/admin/invitations" onClick={() => setMobileMenuOpen(false)} style={{ padding: '0.5rem', fontWeight: 600 }}>Admin Invites</Link>
              </>
            )}
            {isAuthenticated && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowLogoutModal(true);
                }}
                style={{
                  padding: '0.5rem',
                  fontWeight: 600,
                  color: '#dc2626',
                  background: 'none',
                  border: 'none',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <LogOut size={16} /> Log Out
              </button>
            )}
          </div>
        )}

        <style>{`
          @media (min-width: 860px) {
            .desktop-nav { display: flex !important; }
            .mobile-menu-btn { display: none !important; }
          }
          @media (max-width: 859px) {
            .desktop-nav { display: none !important; }
            .mobile-menu-btn { display: inline-flex !important; }
          }
        `}</style>
      </header>

      {/* Logout Confirmation Modal */}
      <LogoutConfirmModal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        onConfirm={confirmLogout}
      />
    </>
  );
}
