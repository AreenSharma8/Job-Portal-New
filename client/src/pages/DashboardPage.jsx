import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { useQuery } from '@tanstack/react-query';
import { usersAPI } from '@/lib/api';
import { Skeleton } from '@/components/ui/Skeleton';
import { User, EditIcon, LogOut } from 'lucide-react';

/**
 * Dashboard Page
 * Displays the user's basic dashboard with profile information
 * Allows quick navigation to profile editing and logout functionality
 */
export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  // Fetch user profile data
  const { data: profileData, isLoading } = useQuery({
    queryKey: ['user-profile'],
    queryFn: usersAPI.getMyProfile,
    enabled: !!user,
  });

  const profile = profileData?.data?.profile || {};

  /**
   * Handle user logout
   * Clears authentication state and redirects to login page
   */
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  /**
   * Navigate to profile editing page
   */
  const handleEditProfile = () => {
    navigate('/profile');
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-1/3" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradients dark:bg-dark-950 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-dark-900 dark:text-white mb-2">
            Welcome back, {user?.name?.split(' ')[0]}!
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Here's your dashboard overview
          </p>
        </div>

        {/* Main Content Card */}
        <div className="bg-white dark:bg-dark-800 rounded-lg shadow-lg p-8">
          {/* Profile Section */}
          <div className="border-b border-gray-200 dark:border-dark-700 pb-6 mb-6">
            <h2 className="text-2xl font-bold text-dark-900 dark:text-white mb-4 flex items-center gap-2">
              <User className="w-6 h-6" />
              Your Profile
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Profile Info */}
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Full Name</p>
                  <p className="text-xl font-semibold text-dark-900 dark:text-white">
                    {user?.name || 'Not provided'}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Email</p>
                  <p className="text-xl font-semibold text-dark-900 dark:text-white break-all">
                    {user?.email}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Account Type</p>
                  <p className="text-xl font-semibold text-dark-900 dark:text-white capitalize">
                    {user?.role || 'User'}
                  </p>
                </div>
              </div>

              {/* Additional Info */}
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Phone</p>
                  <p className="text-xl font-semibold text-dark-900 dark:text-white">
                    {profile?.phone || 'Not provided'}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Location</p>
                  <p className="text-xl font-semibold text-dark-900 dark:text-white">
                    {profile?.location || 'Not provided'}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Headline</p>
                  <p className="text-xl font-semibold text-dark-900 dark:text-white">
                    {profile?.headline || 'Not provided'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-4">
            <button
              onClick={handleEditProfile}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition duration-200"
            >
              <EditIcon className="w-5 h-5" />
              Edit Profile
            </button>

            <button
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition duration-200"
            >
              <LogOut className="w-5 h-5" />
              Logout
            </button>
          </div>
        </div>

        {/* Info Box */}
        <div className="mt-8 bg-blue-50 dark:bg-blue-900 dark:bg-opacity-20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
          <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
            About This Application
          </h3>
          <p className="text-blue-800 dark:text-blue-200 text-sm">
            This is a simplified, clean job portal application focused on core authentication 
            and user management. More features will be added gradually as needed.
          </p>
        </div>
      </div>
    </div>
  );
}
