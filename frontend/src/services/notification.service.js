import api from './api';

export const listNotifications = () => api.get('/notifications').then((r) => r.data.data);
export const unreadNotificationCount = () => api.get('/notifications/unread-count').then((r) => r.data.data.count);
export const markNotificationRead = (id) => api.post(`/notifications/${id}/read`).then((r) => r.data);
export const markAllNotificationsRead = () => api.post('/notifications/read-all').then((r) => r.data);
