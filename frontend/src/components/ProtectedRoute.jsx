import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, roleRequired }) {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <p style={{ color: 'var(--color-primary)', fontWeight: 600 }}>Loading session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redirect to login preserving intended target
    const loginTarget = roleRequired === 'admin' ? '/admin/login' : '/login';
    return <Navigate to={loginTarget} state={{ from: location }} replace />;
  }

  if (roleRequired === 'admin' && user.role !== 'admin' && user.role !== 'superadmin') {
    return <Navigate to="/citizen/dashboard" replace />;
  }

  if (roleRequired === 'citizen' && user.role !== 'citizen') {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return children;
}
