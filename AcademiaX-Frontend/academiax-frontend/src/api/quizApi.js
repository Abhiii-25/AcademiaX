import axiosInstance from './axiosInstance';

export const quizApi = {
  create: (payload) => axiosInstance.post('/api/quizzes/create', payload),
  remove: (id) => axiosInstance.delete(`/api/quizzes/${id}`),
  getById: (id) => axiosInstance.get(`/api/quizzes/${id}`),
  getByCourse: (courseId) => axiosInstance.get(`/api/quizzes/course/${courseId}`),
  getMyCreatedQuizzes: () => axiosInstance.get('/api/quizzes/me/created'),

  attempt: (quizId, payload) => axiosInstance.post(`/api/quizzes/attempt/${quizId}`, payload),
  getMyResults: () => axiosInstance.get('/api/quizzes/me/results'),
  getResultsForQuiz: (quizId) => axiosInstance.get(`/api/quizzes/${quizId}/results`),
};
