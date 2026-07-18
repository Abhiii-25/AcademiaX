import axios from 'axios';
import { tokenStorage } from '../utils/tokenStorage';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

const axiosInstance = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ---- Request interceptor: attach JWT automatically ----
axiosInstance.interceptors.request.use(
  (config) => {
    const token = tokenStorage.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Let the browser set the correct multipart boundary for file uploads
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ---- Response interceptor: normalize errors, handle 401 ----
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    if (status === 401) {
      // Token missing/invalid/expired - clear session and force re-login
      tokenStorage.clearAll();
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

/**
 * Extracts a human-readable message from the backend's standard
 * ApiResponse error shape: { success, message, errors }
 */
export function extractErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const status = error.response?.status;
  const data = error.response?.data;

  if (data?.errors?.length) {
    return data.errors.join(', ');
  }
  if (data?.message) {
    return data.message;
  }
  if (status === 403) {
    return 'You do not have permission to perform this action.';
  }
  if (status === 404) {
    return 'The requested resource was not found.';
  }
  if (status === 500) {
    return 'A server error occurred. Please try again later.';
  }
  if (error.code === 'ERR_NETWORK') {
    return 'Cannot reach the server. Please check your connection.';
  }
  return fallback;
}

export default axiosInstance;
