import axios from 'axios';

const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');
export const TOKEN_STORAGE_KEY = 'taskplanet_social_token';

/**
 * Shared Axios instance configured with the API base URL and Bearer JWT injection.
 */
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Extracts a clean, user-friendly message from an Axios error.
 */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'Request timed out. The server may be waking up — please retry.';
  }
  if (error?.message === 'Network Error') {
    return 'Unable to reach the server. Please check your connection.';
  }
  return error?.message || fallback;
}

export default apiClient;
