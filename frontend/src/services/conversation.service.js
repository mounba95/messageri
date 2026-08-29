import api from './api';

export const listConversations = () => api.get('/conversations').then((r) => r.data.data);
export const getConversation = (id) => api.get(`/conversations/${id}`).then((r) => r.data.data);
export const startPrivateConversation = (userId) => api.post('/conversations', { type: 'PRIVATE', userId }).then((r) => r.data.data);
export const createGroup = (payload) => api.post('/conversations', { type: 'GROUP', ...payload }).then((r) => r.data.data);
export const updateGroup = (id, payload) => api.put(`/conversations/${id}`, payload).then((r) => r.data.data);
export const addMembers = (id, memberIds) => api.post(`/conversations/${id}/members`, { memberIds }).then((r) => r.data.data);
export const updateMemberRole = (id, memberId, role) =>
  api.put(`/conversations/${id}/members/${memberId}`, { role }).then((r) => r.data.data);
export const removeMember = (id, memberId) => api.delete(`/conversations/${id}/members/${memberId}`).then((r) => r.data);
export const leaveConversation = (id) => api.post(`/conversations/${id}/leave`).then((r) => r.data);
export const markConversationRead = (id) => api.post(`/conversations/${id}/read`).then((r) => r.data);
export const listMessages = (conversationId, params) =>
  api.get(`/conversations/${conversationId}/messages`, { params }).then((r) => r.data.data);
