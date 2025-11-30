import { getAppCheck } from 'firebase/app-check';
import { getApp } from 'firebase/app';
import app from '../config/firebase.js';

/**
 * Get App Check token for backend requests
 * @returns {Promise<string>} App Check token
 */
export const getAppCheckToken = async () => {
  try {
    const appCheck = getAppCheck(getApp());
    const { token } = await appCheck.getToken();

    if (!token) {
      throw new Error('Failed to get App Check token');
    }

    return token;
  } catch (error) {
    console.error('Error getting App Check token:', error);
    throw error;
  }
};

/**
 * Initialize App Check token refresh
 * This ensures tokens are automatically refreshed
 * Token auto-refresh is enabled in firebase.js config
 */
export const initializeAppCheckRefresh = () => {
  try {
    // App Check is already initialized in firebase.js
    // This function just ensures it's ready
    getAppCheck(getApp());
    return true;
  } catch (error) {
    console.error('Error initializing App Check:', error);
    return false;
  }
};

