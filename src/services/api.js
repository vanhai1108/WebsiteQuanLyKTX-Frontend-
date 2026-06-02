/**
 * API Service Layer
 * Centralized axios instance for all HTTP requests.
 */
import axios from 'axios';

const BASE_URL = 'http://localhost:8081';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authAPI = {
  login: (credentials) => api.post('/api/auth/login', credentials),
  createAccount: (data) => api.post('/api/auth/create-account', data),
  deleteUser: (userId) => api.delete(`/api/auth/users/${userId}`),
  changePassword: (userId, data) => api.put(`/api/auth/change-password/${userId}`, data),
};

// ─── Students ─────────────────────────────────────────────────────────────────
export const studentsAPI = {
  getAll: () => api.get('/api/students'),
  getById: (id) => api.get(`/api/students/${id}`),
  getByUser: (userId) => api.get(`/api/students/${userId}`),
  create: (data) => api.post('/api/students', data),
  update: (id, data) => api.put(`/api/students/${id}`, data),
  delete: (id) => api.delete(`/api/students/${id}`),
};

// ─── Rooms ─────────────────────────────────────────────────────────────────────
export const roomsAPI = {
  getAll: () => api.get('/api/rooms'),
  create: (data) => api.post('/api/rooms', data),
  update: (id, data) => api.put(`/api/rooms/${id}`, data),
  delete: (id) => api.delete(`/api/rooms/${id}`),
  lock: (id, reason) => api.put(`/api/rooms/${id}/lock`, { reason }),
  unlock: (id) => api.put(`/api/rooms/${id}/unlock`),
};

// ─── Registrations ─────────────────────────────────────────────────────────────
export const registrationsAPI = {
  getAll: () => api.get('/api/registrations'),
  getByStudent: (studentId) => api.get(`/api/registrations/student/${studentId}`),
  submit: (studentId, roomId) => api.post('/api/registrations/submit', null, { params: { studentId, roomId } }),
  approve: (id, roomId) => api.put(`/api/registrations/${id}/approve`, { roomId }),
  reject: (id, reason) => api.put(`/api/registrations/${id}/reject`, { reason }),
  delete: (id) => api.delete(`/api/registrations/${id}`),
  create: (studentId, roomId) => api.post('/api/registrations', { studentId, roomId }),
};

// ─── Contracts ─────────────────────────────────────────────────────────────────
export const contractsAPI = {
  getAll: () => api.get('/api/contracts'),
  getByStudent: (studentId) => api.get(`/api/contracts/student/${studentId}`),
  create: (data) => api.post('/api/contracts', data),
  accept: (id) => api.put(`/api/contracts/${id}/accept`),
  reject: (id, reason) => api.put(`/api/contracts/${id}/reject`, { reason }),
  terminate: (id) => api.put(`/api/contracts/${id}/terminate`),
  renew: (id, months) => api.put(`/api/contracts/${id}/renew`, { months }),
  delete: (id) => api.delete(`/api/contracts/${id}`),
  getPdf: (id) => api.get(`/api/contracts/${id}/pdf`, { responseType: 'blob' }),
};

// ─── Invoices ─────────────────────────────────────────────────────────────────
export const invoicesAPI = {
  getAll: () => api.get('/api/invoices'),
  getByStudent: (studentId) => api.get(`/api/invoices/student/${studentId}`),
  createForStudent: (studentId, data) => api.post(`/api/invoices/student/${studentId}`, data),
  create: (data) => api.post('/api/invoices', data),
  updateStatus: (id, status) => api.put(`/api/invoices/${id}/status`, null, { params: { status } }),
  delete: (id) => api.delete(`/api/invoices/${id}`),
};

// ─── Notifications ─────────────────────────────────────────────────────────────
export const notificationsAPI = {
  get: (params) => api.get('/api/notifications', { params }),
  markRead: (params) => api.put('/api/notifications/mark-read', null, { params }),
  create: (data) => api.post('/api/notifications', data),
  delete: (id) => api.delete(`/api/notifications/${id}`),
};

// ─── Transfers ─────────────────────────────────────────────────────────────────
export const transfersAPI = {
  getAll: () => api.get('/api/room-transfers'),
  create: (data) => api.post('/api/room-transfers', data),
  approve: (id) => api.put(`/api/room-transfers/${id}/approve`),
  reject: (id, reason) => api.put(`/api/room-transfers/${id}/reject`, { reason }),
  delete: (id) => api.delete(`/api/room-transfers/${id}`),
};

// ─── Reports ──────────────────────────────────────────────────────────────────
export const reportsAPI = {
  getAdminStats: () => api.get('/api/reports/admin-stats'),
  getCharts: () => api.get('/api/reports/charts'),
};

// ─── Dashboard ────────────────────────────────────────────────────────────────
export const dashboardAPI = {
  getAdminStats: () => api.get('/api/dashboard/admin'),
};

export default api;
