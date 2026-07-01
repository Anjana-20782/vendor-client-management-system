import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  FiHome, 
  FiUsers, 
  FiBriefcase, 
  FiBarChart2, 
  FiSettings, 
  FiChevronLeft, 
  FiChevronRight,
  FiShield
} from 'react-icons/fi';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { user } = useAuth();

  // Define navigation items based on roles
  const getNavItems = () => {
    const baseItems = [
      { path: '/dashboard', name: 'Dashboard', icon: FiHome, roles: ['superadmin', 'admin', 'vendor'] },
      { path: '/admins', name: 'Admin Management', icon: FiShield, roles: ['superadmin'] },
      { path: '/vendors', name: 'Vendor Management', icon: FiBriefcase, roles: ['superadmin', 'admin'] },
      { path: '/clients', name: 'Client Management', icon: FiUsers, roles: ['vendor'] },
      { path: '/reports', name: 'Reports & Analytics', icon: FiBarChart2, roles: ['superadmin', 'admin', 'vendor'] },
      { path: '/settings', name: 'Profile & Settings', icon: FiSettings, roles: ['superadmin', 'admin', 'vendor'] },
    ];

    return baseItems.filter(item => item.roles.includes(user?.role));
  };

  const navItems = getNavItems();

  const getRoleBadge = (role) => {
    switch (role) {
      case 'superadmin':
        return 'bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-400';
      case 'admin':
        return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400';
      case 'vendor':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400';
      default:
        return 'bg-slate-100 text-slate-800 dark:bg-slate-900/30 dark:text-slate-400';
    }
  };

  return (
    <aside 
      className={`fixed top-0 left-0 z-35 h-screen bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-all duration-300 ease-in-out flex flex-col justify-between ${
        isOpen ? 'w-64' : 'w-20'
      }`}
    >
      <div>
        {/* Header / Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-3 overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-600/20 shrink-0">
              V
            </div>
            {isOpen && (
              <span className="font-display font-bold text-xl tracking-tight bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-violet-400 whitespace-nowrap">
                VCMS Portal
              </span>
            )}
          </div>
          <button 
            onClick={toggleSidebar}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
          >
            {isOpen ? <FiChevronLeft size={18} /> : <FiChevronRight size={18} />}
          </button>
        </div>

        {/* User Info Quick View (only when open) */}
        {isOpen && user && (
          <div className="p-4 mx-4 my-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800/30">
            <div className="flex items-center space-x-3">
              <img 
                src={user.avatar} 
                alt={user.name} 
                className="w-10 h-10 rounded-xl object-cover border-2 border-white dark:border-slate-800 shadow-sm"
              />
              <div className="overflow-hidden">
                <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">{user.name}</h4>
                <span className={`inline-block px-2 py-0.5 text-[10px] font-bold rounded-full mt-1 uppercase tracking-wide ${getRoleBadge(user.role)}`}>
                  {user.role === 'superadmin' ? 'Super Admin' : user.role}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Links */}
        <nav className="px-3 space-y-1 mt-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => 
                  `flex items-center space-x-3 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 group ${
                    isActive 
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/15 dark:bg-indigo-600 dark:text-white' 
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-indigo-600 dark:hover:text-indigo-400'
                  }`
                }
              >
                <Icon size={20} className="shrink-0 group-hover:scale-105 transition-transform" />
                {isOpen && <span className="whitespace-nowrap">{item.name}</span>}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-800">
        {isOpen ? (
          <p className="text-center text-[11px] text-slate-400 dark:text-slate-500 font-medium">
            &copy; 2026 VCMS. v1.0.0
          </p>
        ) : (
          <div className="w-full flex justify-center">
            <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xs font-semibold text-slate-400">
              v1
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
