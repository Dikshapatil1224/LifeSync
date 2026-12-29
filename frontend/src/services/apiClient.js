import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'lifesync_auth_token';

const baseURL = import.meta.env.VITE_API_BASE_URL || '';

let unauthorizedHandler = null;

/**
 * Registers a callback invoked when an authenticated request receives HTTP 401.
 */
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export const apiClient = axios.create({
  baseURL,
  timeout: 15000,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || '';
    const isAuthEndpoint =
      requestUrl.includes('/api/auth/login') || requestUrl.includes('/api/auth/register');

    if (status === 401 && !isAuthEndpoint) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      if (typeof unauthorizedHandler === 'function') {
        unauthorizedHandler();
      }
    }

    return Promise.reject(error);
  }
);

/**
 * Extracts a user-friendly error message from Spring Boot REST error responses.
 */
export function extractApiError(error, fallback = 'An unexpected error occurred.') {
  if (!error) return fallback;
  const status = error.response?.status;
  const requestUrl = error.config?.url || '';
  const serverMessage = error.response?.data?.message || error.response?.data?.error;

  if (requestUrl.includes('/api/auth/login') && (status === 401 || status === 403 || status === 500)) {
    return serverMessage && serverMessage !== 'Internal Server Error'
      ? serverMessage
      : 'Invalid email or password.';
  }

  if (serverMessage) return serverMessage;
  if (status === 413) {
    return 'File exceeds the server upload size limit (maximum 10 MB per file).';
  }
  if (status === 401 || status === 403) return 'Your session is unauthorized or expired.';
  if (status === 404) return 'The requested resource was not found.';
  if (error.code === 'ERR_NETWORK') {
    return 'Cannot reach the LifeSync backend server. Make sure Spring Boot is running on port 8080.';
  }
  return error.message || fallback;
}
