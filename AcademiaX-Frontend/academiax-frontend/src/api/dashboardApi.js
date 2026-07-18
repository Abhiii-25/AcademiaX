import axiosInstance from './axiosInstance';

export const dashboardApi = {
  getAdminDashboard: () => axiosInstance.get('/api/dashboard/admin'),
  getFacultyDashboard: () => axiosInstance.get('/api/dashboard/faculty'),
  getStudentDashboard: () => axiosInstance.get('/api/dashboard/student'),
};
