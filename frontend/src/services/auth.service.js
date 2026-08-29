import api from './api';

export const login = (email, password) => api.post('/auth/login', { email, password }).then((r) => r.data.data);
export const fetchMe = () => api.get('/auth/me').then((r) => r.data.data);
export const logout = () => api.post('/auth/logout');
export const registerUser = (payload) => api.post('/auth/register', payload).then((r) => r.data.data);
export const signup = (payload) => api.post('/auth/signup', payload).then((r) => r.data.data);
export const listPublicServices = () => api.get('/services/public').then((r) => r.data.data);
