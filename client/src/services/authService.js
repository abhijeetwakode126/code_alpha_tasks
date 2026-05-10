import api from './api';

export const register       = (data)         => api.post('/auth/register', data);
export const verifyOTP      = (data)         => api.post('/auth/verify-otp', data);
export const login          = (data)         => api.post('/auth/login', data);
export const logout         = (refreshToken) => api.post('/auth/logout', { refreshToken });
export const forgotPassword = (email)        => api.post('/auth/forgot-password', { email });
export const resetPassword  = (data)         => api.post('/auth/reset-password', data);
export const getMe          = ()             => api.get('/users/me');
export const updateMe       = (formData)     => api.patch('/users/me', formData);
export const changePassword = (data)         => api.patch('/users/me/password', data);

// ── New: OTP helpers ───────────────────────────────────────────────────────────
// Sends a fresh OTP to an unverified email (called by Login on 403)
export const forgotOTP = (data) => api.post('/auth/forgot-otp', data);
// Resends OTP from the VerifyOTP screen
export const resendOTP = (data) => api.post('/auth/resend-otp', data);