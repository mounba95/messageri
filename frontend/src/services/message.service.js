import api from './api';

export const sendMessage = (payload) => api.post('/messages', payload).then((r) => r.data.data);
export const editMessage = (id, content) => api.put(`/messages/${id}`, { content }).then((r) => r.data.data);
export const deleteMessage = (id, scope) => api.delete(`/messages/${id}`, { params: { scope } }).then((r) => r.data.data);
export const forwardMessage = (id, targetConversationIds) =>
  api.post(`/messages/${id}/forward`, { targetConversationIds }).then((r) => r.data.data);
export const addReaction = (id, emoji) => api.post(`/messages/${id}/reactions`, { emoji }).then((r) => r.data.data);
export const removeReaction = (id, emoji) =>
  api.delete(`/messages/${id}/reactions`, { data: { emoji } }).then((r) => r.data.data);
export const getMessageInfo = (id) => api.get(`/messages/${id}/info`).then((r) => r.data.data);
