import api from './axios';

export const login = (payload) => api.post('/login', payload);
export const forgotPassword = (payload) => api.post('/forgot', payload);
export const resetPassword = (payload) => api.post('/reset', payload);
