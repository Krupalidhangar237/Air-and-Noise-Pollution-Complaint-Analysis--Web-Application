import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

// Public Pages
import HomePage from './pages/HomePage';
import PublicMapPage from './pages/PublicMapPage';
import RecommendationsPage from './pages/RecommendationsPage';
import HowItWorksPage from './pages/HowItWorksPage';
import AboutPage from './pages/AboutPage';

// Authentication Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import VerifyOtpPage from './pages/VerifyOtpPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminRegisterPage from './pages/AdminRegisterPage';

// Citizen Protected Pages
import CitizenDashboard from './pages/CitizenDashboard';
import SubmitComplaintPage from './pages/SubmitComplaintPage';
import ComplaintDetailPage from './pages/ComplaintDetailPage';
import CitizenProfilePage from './pages/CitizenProfilePage';

// Admin Protected Pages
import AdminDashboard from './pages/AdminDashboard';
import AdminComplaintsPage from './pages/AdminComplaintsPage';
import AdminComplaintDetailPage from './pages/AdminComplaintDetailPage';
import AdminDepartmentsPage from './pages/AdminDepartmentsPage';
import AdminAuditLogsPage from './pages/AdminAuditLogsPage';
import AdminInvitationsPage from './pages/AdminInvitationsPage';
import AdminPowerBIPage from './pages/AdminPowerBIPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: 'var(--color-bg)' }}>
          <Navbar />
          
          <main style={{ flex: 1 }}>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/public-map" element={<PublicMapPage />} />
              <Route path="/map" element={<Navigate to="/public-map" replace />} />
              <Route path="/recommendations" element={<RecommendationsPage />} />
              <Route path="/how-it-works" element={<HowItWorksPage />} />
              <Route path="/about" element={<AboutPage />} />

              {/* Auth Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/verify-otp" element={<VerifyOtpPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin/register" element={<AdminRegisterPage />} />

              {/* Citizen Protected Routes */}
              <Route
                path="/citizen/dashboard"
                element={
                  <ProtectedRoute requiredRole="citizen">
                    <CitizenDashboard />
                  </ProtectedRoute>
                }
              />
              <Route path="/dashboard" element={<Navigate to="/citizen/dashboard" replace />} />

              <Route
                path="/citizen/submit"
                element={
                  <ProtectedRoute requiredRole="citizen">
                    <SubmitComplaintPage />
                  </ProtectedRoute>
                }
              />
              <Route path="/submit" element={<Navigate to="/citizen/submit" replace />} />

              <Route
                path="/citizen/complaint/:id"
                element={
                  <ProtectedRoute requiredRole="citizen">
                    <ComplaintDetailPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/complaints/:id"
                element={
                  <ProtectedRoute>
                    <ComplaintDetailPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/citizen/profile"
                element={
                  <ProtectedRoute requiredRole="citizen">
                    <CitizenProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route path="/profile" element={<Navigate to="/citizen/profile" replace />} />

              {/* Admin Protected Routes */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/complaints"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <AdminComplaintsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/complaints/:id"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <AdminComplaintDetailPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/departments"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <AdminDepartmentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/audit-logs"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <AdminAuditLogsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/invitations"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <AdminInvitationsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/powerbi"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <AdminPowerBIPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/dashboard-analytics"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <AdminPowerBIPage />
                  </ProtectedRoute>
                }
              />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          <Footer />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}
