const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('maha_auth_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMsg = data.detail || data.message || `Request failed with status ${response.status}`;
    throw new Error(errorMsg);
  }

  return data;
}

// Authentication Endpoints
export const authApi = {
  login: (email, password) => apiFetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  }),
  registerCitizen: (full_name, email, password) => apiFetch('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ full_name, email, password })
  }),
  verifyOtp: (email, otp_code) => apiFetch('/api/auth/verify-otp', {
    method: 'POST',
    body: JSON.stringify({ email, otp_code })
  }),
  resendOtp: (email, purpose = 'email_verification') => apiFetch('/api/auth/resend-otp', {
    method: 'POST',
    body: JSON.stringify({ email, purpose })
  }),
  forgotPassword: (email) => apiFetch('/api/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email })
  }),
  resetPassword: (email, otp_code, new_password) => apiFetch('/api/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ email, otp_code, new_password })
  }),
  getMe: () => apiFetch('/api/auth/me'),
  inviteAdmin: (email) => apiFetch('/api/auth/admin/invite', {
    method: 'POST',
    body: JSON.stringify({ email })
  }),
  registerAdmin: (invitation_token, full_name, password) => apiFetch('/api/auth/admin/register', {
    method: 'POST',
    body: JSON.stringify({ invitation_token, full_name, password })
  })
};

// Citizen Complaint Endpoints
export const complaintApi = {
  submit: (complaintData) => apiFetch('/api/complaints', {
    method: 'POST',
    body: JSON.stringify(complaintData)
  }),
  getMyComplaints: (statusFilter = null) => {
    const q = statusFilter ? `?status_filter=${encodeURIComponent(statusFilter)}` : '';
    return apiFetch(`/api/complaints/my${q}`);
  },
  getDetail: (id) => apiFetch(`/api/complaints/${id}`),
  confirmResolution: (id, is_confirmed, feedback = '') => apiFetch(`/api/complaints/${id}/confirm-resolution`, {
    method: 'POST',
    body: JSON.stringify({ is_confirmed, feedback })
  }),
  submitFeedback: (id, feedbackData) => apiFetch(`/api/complaints/${id}/feedback`, {
    method: 'POST',
    body: JSON.stringify(feedbackData)
  })
};

// Admin Endpoints
export const adminApi = {
  getComplaints: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        query.append(key, val);
      }
    });
    return apiFetch(`/api/admin/complaints?${query.toString()}`);
  },
  getComplaintDetail: (id) => apiFetch(`/api/admin/complaints/${id}`),
  updateStatus: (id, new_status, comments = '', rejection_reason = '') => apiFetch(`/api/admin/complaints/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ new_status, comments, rejection_reason })
  }),
  assignDepartment: (id, department_id, comments = '') => apiFetch(`/api/admin/complaints/${id}/assign-department`, {
    method: 'PATCH',
    body: JSON.stringify({ department_id, comments })
  }),
  correctPrediction: (id, field_corrected, corrected_value, reason, approve_for_retraining = false) => apiFetch(`/api/admin/complaints/${id}/correct-prediction`, {
    method: 'POST',
    body: JSON.stringify({ field_corrected, corrected_value, reason, approve_for_retraining })
  }),
  overridePriority: (id, priority, reason) => apiFetch(`/api/admin/complaints/${id}/override-priority`, {
    method: 'PATCH',
    body: JSON.stringify({ priority, reason })
  }),
  getAuditLogs: (page = 1, limit = 25, action = '') => {
    const q = new URLSearchParams({ page, limit, ...(action ? { action } : {}) });
    return apiFetch(`/api/admin/audit-logs?${q.toString()}`);
  },
  getDepartments: () => apiFetch('/api/admin/departments'),
  createDepartment: (deptData) => apiFetch('/api/admin/departments', {
    method: 'POST',
    body: JSON.stringify(deptData)
  }),
  updateDepartment: (id, deptData) => apiFetch(`/api/admin/departments/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(deptData)
  }),
  getInvitations: () => apiFetch('/api/admin/invitations'),
  getModelVersions: () => apiFetch('/api/admin/model-versions')
};

// Public Endpoints
export const publicApi = {
  getMapAggregates: () => apiFetch('/api/public/map/aggregates'),
  getRecommendations: () => apiFetch('/api/public/recommendations'),
  getStatistics: () => apiFetch('/api/public/statistics')
};

// Analytics & Reporting Endpoints
export const analyticsApi = {
  getOverview: () => apiFetch('/api/admin/analytics/overview'),
  getPowerBiDataset: () => apiFetch('/api/admin/analytics/powerbi/dataset')
};

// Notifications Endpoints
export const notificationApi = {
  getAll: () => apiFetch('/api/notifications'),
  markRead: (id) => apiFetch(`/api/notifications/${id}/read`, { method: 'PATCH' }),
  markAllRead: () => apiFetch('/api/notifications/mark-all-read', { method: 'PATCH' }),
  clearHistory: () => apiFetch('/api/notifications/clear-history', { method: 'DELETE' }),
  delete: (id) => apiFetch(`/api/notifications/${id}`, { method: 'DELETE' }),
  getPreferences: () => apiFetch('/api/notifications/preferences'),
  updatePreferences: (prefs) => apiFetch('/api/notifications/preferences', {
    method: 'PUT',
    body: JSON.stringify(prefs)
  })
};

export { API_BASE_URL };
