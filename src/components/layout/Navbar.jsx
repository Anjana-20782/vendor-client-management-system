import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { FiSun, FiMoon, FiLogOut, FiMenu, FiUser } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Navbar = ({ onMenuClick, sidebarOpen }) => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  // Map pathnames to beautiful page titles
  const getPageTitle = (pathname) => {
    if (pathname.startsWith('/dashboard')) return 'Dashboard Overview';
    if (pathname.startsWith('/admins')) return 'System Administrators';
    if (pathname.startsWith('/vendors')) return 'Vendors Directory';
    if (pathname.startsWith('/clients')) return 'Clients Portfolio';
    if (pathname.startsWith('/reports')) return 'Reports & Analytics';
    if (pathname.startsWith('/settings')) return 'Account Settings';
    return 'VCMS Portal';
  };

  const handleLogout = async () => {
    try {
      await toast.promise(
        logout(),
        {
          loading: 'Logging out...',
          success: <b>Logged out successfully!</b>,
          error: <b>Logout failed.</b>,
        }
      );
      navigate('/login');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <header className="sticky top-0 z-30 h-16 w-full glass-panel border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between px-6 transition-colors duration-300">
      {/* Left side: Mobile Toggle & Page Title */}
      <div className="flex items-center space-x-4">
        <button
          onClick={onMenuClick}
          className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
          aria-label="Toggle Menu"
        >
          <FiMenu size={20} />
        </button>
        <h1 className="font-display font-bold text-lg md:text-xl text-slate-800 dark:text-slate-100 tracking-tight m-0">
          {getPageTitle(location.pathname)}
        </h1>
      </div>

      {/* Right side: Actions & Profile */}
      <div className="flex items-center space-x-3">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all duration-200"
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {isDark ? <FiSun size={18} /> : <FiMoon size={18} />}
        </button>

        {/* Vertical Separator */}
        <div className="h-6 w-px bg-slate-200 dark:bg-slate-800"></div>

        {/* User Info & Quick Actions */}
        {user && (
          <div className="flex items-center space-x-3">
            <div className="hidden md:flex flex-col text-right">
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-tight">
                {user.name}
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium capitalize">
                {user.role === 'superadmin' ? 'Super Admin' : user.role}
              </span>
            </div>
            
            <img
              src={user.avatar}
              alt={user.name}
              className="w-9 h-9 rounded-xl object-cover border border-slate-200 dark:border-slate-800 shadow-sm cursor-pointer hover:border-indigo-500 transition-colors"
              onClick={() => navigate('/settings')}
            />

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="p-2.5 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/30 text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 transition-all duration-200"
              title="Logout"
            >
              <FiLogOut size={18} />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
