import axiosInstance from './axiosInstance';

export const attendanceApi = {
  mark: (payload) => axiosInstance.post('/api/attendance/mark', payload),
  getForStudent: (studentId) => axiosInstance.get(`/api/attendance/student/${studentId}`),
  getMyAttendance: () => axiosInstance.get('/api/attendance/me'),
  getMyPercentage: () => axiosInstance.get('/api/attendance/me/percentage'),
  /** date: 'YYYY-MM-DD' (optional) */
  getCourseReport: (courseId, date) =>
    axiosInstance.get(`/api/attendance/report/course/${courseId}`, { params: date ? { date } : {} }),
};
