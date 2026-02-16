import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useThemeStore } from './stores/themeStore';

// Components
import { ProtectedRoute, GuestRoute } from './components/auth/ProtectedRoute';
import { DashboardLayout, AuthLayout } from './components/layout/Layout';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Dashboard Pages
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';

/**
 * Main App Component
 * 
 * This is a simplified job portal application with core authentication and user features.
 * 
 * Routes:
 * - /login: User login page (guest only)
 * - /register: User registration page (guest only)
 * - /dashboard: User dashboard (protected)
 * - /profile: User profile editing (protected)
 * - /: Redirects to either dashboard (if logged in) or login (if not)
 */
function App() {
  const { initTheme } = useThemeStore();

  useEffect(() => {
    initTheme();
  }, [initTheme]);

  return (
    <Routes>
      {/* Auth Routes - Only accessible when NOT logged in */}
      <Route
        path="/login"
        element={
          <GuestRoute>
            <AuthLayout>
              <LoginPage />
            </AuthLayout>
          </GuestRoute>
        }
      />
      <Route
        path="/register"
        element={
          <GuestRoute>
            <AuthLayout>
              <RegisterPage />
            </AuthLayout>
          </GuestRoute>
        }
      />

      {/* Protected Dashboard Routes - Only accessible when logged in */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <DashboardPage />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <ProfilePage />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      {/* Redirect root path based on authentication status */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      {/* Catch all - redirect to dashboard */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;
