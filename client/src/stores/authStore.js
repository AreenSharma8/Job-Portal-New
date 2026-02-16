import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Authentication Store
 * 
 * Global state management for user authentication using Zustand
 * Handles user information, tokens, and authentication status
 * Persists authentication data to localStorage
 * 
 * Store Properties:
 * - user: Current user object with id, name, email, role
 * - accessToken: JWT access token for API requests
 * - isAuthenticated: Boolean indicating if user is logged in
 * - isLoading: Boolean indicating if auth state is being checked
 */
export const useAuthStore = create(
  persist(
    (set, get) => ({
      // State Properties
      /** @type {Object|null} Currently logged in user */
      user: null,
      
      /** @type {String|null} JWT access token for API authentication */
      accessToken: null,
      
      /** @type {Boolean} Whether user is currently authenticated */
      isAuthenticated: false,
      
      /** @type {Boolean} Whether auth state is being initialized */
      isLoading: true,

      /**
       * Set user and authentication state
       * Called after successful login/registration
       * @param {Object} user - User object from API
       */
      setUser: (user) => set({ user, isAuthenticated: !!user, isLoading: false }),

      /**
       * Update access token
       * Called when token is refreshed
       * @param {String} accessToken - New JWT access token
       */
      setAccessToken: (accessToken) => set({ accessToken }),

      /**
       * Set authenticated user and token
       * Called during login flow
       * @param {Object} user - User object from API
       * @param {String} accessToken - JWT access token
       */
      login: (user, accessToken) =>
        set({ user, accessToken, isAuthenticated: true, isLoading: false }),

      /**
       * Clear all authentication data
       * Called during logout
       */
      logout: () =>
        set({ user: null, accessToken: null, isAuthenticated: false, isLoading: false }),

      /**
       * Set loading state
       * Used during authentication state initialization
       * @param {Boolean} isLoading - Loading state
       */
      setLoading: (isLoading) => set({ isLoading }),

      /**
       * Check if user has specific role
       * @param {String} role - Role to check (admin, employer, applicant)
       * @returns {Boolean} Whether user has the specified role
       */
      hasRole: (role) => get().user?.role === role,

      /**
       * Check if user is admin
       * @returns {Boolean} Whether user has admin role
       */
      isAdmin: () => get().user?.role === 'admin',

      /**
       * Check if user is employer
       * @returns {Boolean} Whether user has employer role
       */
      isEmployer: () => get().user?.role === 'employer',

      /**
       * Check if user is applicant
       * @returns {Boolean} Whether user has applicant role
       */
      isApplicant: () => get().user?.role === 'applicant',
    }),
    {
      // Persistence Configuration
      name: 'auth-storage', // localStorage key
      
      // Only persist these properties
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
