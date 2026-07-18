import axiosInstance from './axiosInstance';

export const timetableApi = {
  create: (payload) => axiosInstance.post('/api/timetable', payload),
  update: (id, payload) => axiosInstance.put(`/api/timetable/${id}`, payload),
  remove: (id) => axiosInstance.delete(`/api/timetable/${id}`),
  /** params: { departmentId, year, semester } */
  filter: (params = {}) => axiosInstance.get('/api/timetable', { params }),
  getMyTimetable: () => axiosInstance.get('/api/timetable/me'),
};
