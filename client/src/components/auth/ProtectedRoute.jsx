import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';

/**
 * Protected Route Component
 * 
 * Guards routes that require authentication
 * Redirects unauthenticated users to login page
 * 
 * @param {Object} children - Component to render if authenticated
 * @param {Array} roles - Optional array of allowed roles (e.g., ['admin', 'applicant'])
 * @example
 * <ProtectedRoute roles={['admin']}>
 *   <AdminPage />
 * </ProtectedRoute>
 */
export function ProtectedRoute({ children, roles }) {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check role-based access if roles are specified
  if (roles && !roles.includes(user?.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // Render component if authenticated (and authorized)
  return children;
}

/**
 * Guest Route Component
 * 
 * Guards routes that should only be accessible by unauthenticated users
 * Typically used for login and register pages
 * Redirects authenticated users to dashboard
 * 
 * @param {Object} children - Component to render if not authenticated
 * @example
 * <GuestRoute>
 *   <LoginPage />
 * </GuestRoute>
 */
export function GuestRoute({ children }) {
  const { isAuthenticated } = useAuthStore();

  // Redirect to dashboard if already authenticated
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  // Render component if not authenticated
  return children;
}
