import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true, // Crucial: send/receive HTTP-only cookies
  headers: {
    'Content-Type': 'application/json'
  }
});

// Response interceptor for unified error extraction
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const errorData = error.response?.data;
    const message =
      errorData?.message ||
      error.message ||
      'An unexpected network error occurred';

    return Promise.reject({
      status: error.response?.status,
      message,
      errors: errorData?.errors || null
    });
  }
);

export default api;
