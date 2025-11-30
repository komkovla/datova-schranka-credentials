import axios from 'axios';
import { getAppCheckToken } from './appCheck.js';

const API_BASE_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add App Check token to requests
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await getAppCheckToken();
      if (token) {
        config.headers['X-Firebase-AppCheck'] = token;
      }
    } catch (error) {
      console.error('Failed to get App Check token:', error);
      // Don't block the request, but log the error
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const storeCredentials = async (chatId, login, password) => {
  try {
    const response = await apiClient.post('/api/credentials', {
      chatId,
      login,
      password,
    });
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.message || 'Failed to store credentials');
    }
    throw new Error('Network error: Failed to store credentials');
  }
};

