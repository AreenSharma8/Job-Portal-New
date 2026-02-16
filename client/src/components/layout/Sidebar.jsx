import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { LayoutDashboard, UserCircle } from 'lucide-react';

/**
 * Sidebar Component
 * 
 * Displays navigation links for the authenticated user's dashboard.
 * Simplified to show only essential links: Dashboard and Profile.
 * 
 * Features:
 * - Active link highlighting
 * - Responsive design (hidden on mobile)
 * - Dark mode support
 */

const sidebarLinks = [
  {
    to: '/dashboard',
    icon: LayoutDashboard,
    label: 'Dashboard',
  },
  {
    to: '/profile',
    icon: UserCircle,
    label: 'Edit Profile',
  },
];

export default function Sidebar() {
  return (
    <aside className="hidden lg:flex flex-col w-64 bg-white dark:bg-dark-800 border-r border-dark-200 dark:border-dark-700 min-h-[calc(100vh-4rem)]">
      <nav className="p-4 space-y-1">
        {sidebarLinks.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                  : 'text-dark-600 dark:text-dark-400 hover:bg-dark-50 dark:hover:bg-dark-700 hover:text-dark-900 dark:hover:text-dark-100'
              )
            }
          >
            <link.icon size={18} />
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
