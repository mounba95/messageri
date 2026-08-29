import api from './api';

export const listUsers = (params) => api.get('/users', { params }).then((r) => r.data.data);
export const getUser = (id) => api.get(`/users/${id}`).then((r) => r.data.data);
export const updateUser = (id, payload) => api.put(`/users/${id}`, payload).then((r) => r.data.data);
export const resetPassword = (id, password) => api.post(`/users/${id}/reset-password`, { password }).then((r) => r.data);
export const deactivateUser = (id) => api.post(`/users/${id}/deactivate`).then((r) => r.data.data);
export const reactivateUser = (id) => api.post(`/users/${id}/reactivate`).then((r) => r.data.data);
export const deleteUser = (id) => api.delete(`/users/${id}`).then((r) => r.data);
export const listPendingUsers = () => api.get('/users/pending').then((r) => r.data.data);
export const approveUser = (id) => api.post(`/users/${id}/approve`).then((r) => r.data.data);
export const rejectUser = (id) => api.post(`/users/${id}/reject`).then((r) => r.data.data);
