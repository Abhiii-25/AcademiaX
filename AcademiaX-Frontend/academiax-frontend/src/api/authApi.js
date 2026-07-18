import axiosInstance from './axiosInstance';

export const authApi = {
  login: (credentials) => axiosInstance.post('/api/auth/login', credentials),
  logout: () => axiosInstance.post('/api/auth/logout'),
  getCurrentUser: () => axiosInstance.get('/api/auth/me'),
};
