import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true, // Crucial: send/receive HTTP-only cookies
  timeout: 35000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Response interceptor for unified error extraction
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const errorData = error.response?.data;
    const isProxyOrUnreachable =
      !error.response ||
      (!errorData?.message && [500, 502, 503, 504].includes(error.response?.status));

    const message =
      errorData?.message ||
      (isProxyOrUnreachable
        ? 'Server is temporarily unavailable or restarting. Please try again in a moment.'
        : error.message) ||
      'An unexpected network error occurred';

    return Promise.reject({
      status: error.response?.status,
      message,
      errors: errorData?.errors || null
    });
  }
);

export default api;
