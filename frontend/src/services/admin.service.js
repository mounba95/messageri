import api from './api';

export const getDashboard = () => api.get('/admin/dashboard').then((r) => r.data.data);
export const getStats = () => api.get('/admin/stats').then((r) => r.data.data);
export const getSettings = () => api.get('/admin/settings').then((r) => r.data.data);
export const updateSettings = (payload) => api.put('/admin/settings', payload).then((r) => r.data.data);

export const listServices = () => api.get('/services').then((r) => r.data.data);
export const createService = (payload) => api.post('/services', payload).then((r) => r.data.data);
export const updateService = (id, payload) => api.put(`/services/${id}`, payload).then((r) => r.data.data);
export const deleteService = (id) => api.delete(`/services/${id}`).then((r) => r.data);

export const listGroups = () => api.get('/groups').then((r) => r.data.data);
export const deleteGroup = (id) => api.delete(`/groups/${id}`).then((r) => r.data);
