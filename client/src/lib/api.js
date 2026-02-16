import axios from 'axios';
import { useAuthStore } from '../stores/authStore';

/**
 * API Client Configuration
 * 
 * Centralized API client for all backend communication
 * Includes automatic token management and error handling
 */

const API_BASE = '/api/v1';

/**
 * Axios instance with default configuration
 * - Base URL points to API gateway
 * - Credentials enabled for cookie handling
 * - JSON content type by default
 */
const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

/**
 * Request Interceptor
 * 
 * Automatically attaches access token to all requests
 * - Gets token from auth store
 * - Adds to Authorization header
 */
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().accessToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Response Interceptor
 * 
 * Handles token refresh when access token expires
 * - Catches 401 unauthorized errors
 * - Uses refresh token to get new access token
 * - Retries original request with new token
 * - Logs out user if refresh fails
 */
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Check if error is 401 and this is not a retry
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Request new access token using refresh token
        const { data } = await axios.post(
          `${API_BASE}/auth/refresh-token`,
          {},
          { withCredentials: true }
        );

        const newToken = data.data.accessToken;
        
        // Update token in auth store
        useAuthStore.getState().setAccessToken(newToken);
        
        // Retry original request with new token
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        // If refresh fails, logout user and redirect to login
        useAuthStore.getState().logout();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;

/**
 * Authentication API
 * 
 * Endpoints for user registration, login, logout, and token management
 */
export const authAPI = {
  /**
   * Register a new user account
   * @param {object} data - Registration data (name, email, password, role)
   * @returns {Promise} User data with access token
   */
  register: (data) => api.post('/auth/register', data),

  /**
   * Login with email and password
   * @param {object} data - Login credentials (email, password)
   * @returns {Promise} User data with access token
   */
  login: (data) => api.post('/auth/login', data),

  /**
   * Logout current user
   * Clears refresh token on server
   * @returns {Promise} Success message
   */
  logout: () => api.post('/auth/logout'),

  /**
   * Get current authenticated user's information
   * @returns {Promise} Current user data
   */
  getMe: () => api.get('/auth/me'),

  /**
   * Refresh access token using refresh token
   * Automatically called when access token expires
   * @returns {Promise} New access token
   */
  refreshToken: () => api.post('/auth/refresh-token'),
};

/**
 * User Profile API
 * 
 * Endpoints for user profile management
 */
export const usersAPI = {
  /**
   * Get current user's profile
   * @returns {Promise} User profile data
   */
  getMyProfile: () => api.get('/users/profile/my'),

  /**
   * Update current user's profile
   * Allowed fields: headline, summary, phone, location, skills, experience, education, socialLinks
   * @param {object} data - Profile data to update
   * @returns {Promise} Updated profile data
   */
  updateMyProfile: (data) => api.put('/users/profile/my', data),
};
