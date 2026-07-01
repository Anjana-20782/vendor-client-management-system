import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { 
  FiUser, FiSliders, FiEye, FiLock, FiCheck, 
  FiSun, FiMoon, FiBell 
} from 'react-icons/fi';
import toast from 'react-hot-toast';

// Schema for Password update validation
const passwordSchema = z.object({
  currentPassword: z.string().min(1, { message: 'Current password is required' }),
  newPassword: z.string().min(6, { message: 'New password must be at least 6 characters long' }),
  confirmPassword: z.string().min(1, { message: 'Please confirm your new password' }),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword']
});

// Schema for Profile update validation
const profileSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters long' }),
  email: z.string().email({ message: 'Please enter a valid email address' }),
});

const SettingsPage = () => {
  const { user, updateProfile } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  // Notification states
  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    auditAlerts: true,
    weeklyReports: false
  });

  // Profile Form
  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
    }
  });

  // Password Form
  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPassword,
    formState: { errors: passwordErrors },
  } = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' }
  });

  const onProfileUpdate = async (data) => {
    try {
      await updateProfile(data);
      toast.success('Profile details updated successfully');
    } catch (err) {
      toast.error('Failed to update profile: ' + err.message);
    }
  };

  const onPasswordUpdate = async (data) => {
    // In our mock setup, the active password is 'password'
    if (data.currentPassword !== 'password') {
      toast.error('Incorrect current password. Hint: Use "password".');
      return;
    }

    try {
      // Simulate API call
      await new Promise(r => setTimeout(r, 800));
      toast.success('Password changed successfully! Keep it secure.');
      resetPassword();
    } catch (err) {
      toast.error('Password change failed.');
    }
  };

  const handleToggleNotification = (key) => {
    setNotifications(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
    toast.success('Preferences updated');
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div>
        <h2 className="font-display font-bold text-2xl text-slate-800 dark:text-slate-100 m-0">
          Profile & Settings
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Manage your account profile, theme preferences, and security configurations.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Avatar & Quick Info */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Profile Card */}
          <div className="glass-card p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 text-center">
            <img
              src={user?.avatar}
              alt={user?.name}
              className="w-24 h-24 rounded-3xl object-cover mx-auto border-2 border-indigo-500 shadow-lg shadow-indigo-500/10 mb-4"
            />
            <h3 className="font-display font-bold text-xl text-slate-800 dark:text-slate-100 truncate">
              {user?.name}
            </h3>
            <p className="text-xs text-slate-455 dark:text-slate-500 font-medium truncate">
              {user?.email}
            </p>
            <span className="inline-block px-3 py-1 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-bold rounded-full mt-4 uppercase tracking-wider border border-indigo-500/20">
              Role: {user?.role === 'superadmin' ? 'Super Admin' : user?.role}
            </span>
          </div>

          {/* Theme Preference Box */}
          <div className="glass-card p-5 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 space-y-4">
            <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-850 pb-2">
              <FiSliders className="text-indigo-500" />
              <span>Theme Preference</span>
            </h4>
            
            <div className="grid grid-cols-2 gap-3">
              {/* Light Mode Box */}
              <button
                onClick={() => isDark && toggleTheme()}
                className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all ${
                  !isDark 
                    ? 'bg-indigo-500/5 border-indigo-500 text-indigo-600 dark:text-indigo-400' 
                    : 'bg-slate-50/50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 text-slate-500'
                }`}
              >
                <FiSun size={20} />
                <span className="text-xs font-bold">Light Mode</span>
              </button>

              {/* Dark Mode Box */}
              <button
                onClick={() => !isDark && toggleTheme()}
                className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all ${
                  isDark 
                    ? 'bg-indigo-500/5 border-indigo-500 text-indigo-600 dark:text-indigo-400' 
                    : 'bg-slate-50/50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 text-slate-500'
                }`}
              >
                <FiMoon size={20} />
                <span className="text-xs font-bold">Dark Mode</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Side: Configuration Forms */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Profile Form */}
          <div className="glass-card p-6 md:p-8 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 space-y-4">
            <h3 className="font-display font-bold text-base text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <FiUser className="text-indigo-500" />
              <span>Personal Details</span>
            </h3>

            <form onSubmit={handleProfileSubmit(onProfileUpdate)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                  Display Name
                </label>
                <input
                  type="text"
                  {...registerProfile('name')}
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
                {profileErrors.name && <p className="text-[10px] text-red-500 font-medium">{profileErrors.name.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                  Email Address
                </label>
                <input
                  type="email"
                  {...registerProfile('email')}
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
                {profileErrors.email && <p className="text-[10px] text-red-500 font-medium">{profileErrors.email.message}</p>}
              </div>

              <div className="sm:col-span-2 flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/10 transition-all"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>

          {/* Security & Password Form */}
          <div className="glass-card p-6 md:p-8 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 space-y-4">
            <h3 className="font-display font-bold text-base text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <FiLock className="text-indigo-500" />
              <span>Update Password</span>
            </h3>

            <form onSubmit={handlePasswordSubmit(onPasswordUpdate)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Current Password */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                    Current Password
                  </label>
                  <input
                    type="password"
                    {...registerPassword('currentPassword')}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                    placeholder="••••••••"
                  />
                  {passwordErrors.currentPassword && <p className="text-[10px] text-red-500 font-medium">{passwordErrors.currentPassword.message}</p>}
                </div>

                {/* New Password */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                    New Password
                  </label>
                  <input
                    type="password"
                    {...registerPassword('newPassword')}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                    placeholder="••••••••"
                  />
                  {passwordErrors.newPassword && <p className="text-[10px] text-red-500 font-medium">{passwordErrors.newPassword.message}</p>}
                </div>

                {/* Confirm Password */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    {...registerPassword('confirmPassword')}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                    placeholder="••••••••"
                  />
                  {passwordErrors.confirmPassword && <p className="text-[10px] text-red-500 font-medium">{passwordErrors.confirmPassword.message}</p>}
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/10 transition-all"
                >
                  Update Password
                </button>
              </div>
            </form>
          </div>

          {/* Notifications Preferences */}
          <div className="glass-card p-6 md:p-8 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 space-y-4">
            <h3 className="font-display font-bold text-base text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <FiBell className="text-indigo-500" />
              <span>Notification Preferences</span>
            </h3>

            <div className="divide-y divide-slate-100 dark:divide-slate-850 text-xs">
              {/* Toggle 1 */}
              <div className="flex items-center justify-between py-3">
                <div>
                  <h4 className="font-semibold text-slate-800 dark:text-slate-200">Email Notifications</h4>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500">Receive alerts when new clients are registered.</p>
                </div>
                <button 
                  onClick={() => handleToggleNotification('emailAlerts')}
                  className={`w-10 h-5.5 rounded-full p-0.5 transition-colors ${notifications.emailAlerts ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-800'}`}
                >
                  <div className={`w-4.5 h-4.5 rounded-full bg-white transition-transform ${notifications.emailAlerts ? 'translate-x-4.5' : 'translate-x-0'}`}></div>
                </button>
              </div>

              {/* Toggle 2 */}
              <div className="flex items-center justify-between py-3">
                <div>
                  <h4 className="font-semibold text-slate-800 dark:text-slate-200">Audit Alerts</h4>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500">Receive alerts for status changes and account modifications.</p>
                </div>
                <button 
                  onClick={() => handleToggleNotification('auditAlerts')}
                  className={`w-10 h-5.5 rounded-full p-0.5 transition-colors ${notifications.auditAlerts ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-800'}`}
                >
                  <div className={`w-4.5 h-4.5 rounded-full bg-white transition-transform ${notifications.auditAlerts ? 'translate-x-4.5' : 'translate-x-0'}`}></div>
                </button>
              </div>

              {/* Toggle 3 */}
              <div className="flex items-center justify-between py-3">
                <div>
                  <h4 className="font-semibold text-slate-800 dark:text-slate-200">Weekly Summary Reports</h4>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500">Receive weekly compilation reports of your scoped data.</p>
                </div>
                <button 
                  onClick={() => handleToggleNotification('weeklyReports')}
                  className={`w-10 h-5.5 rounded-full p-0.5 transition-colors ${notifications.weeklyReports ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-800'}`}
                >
                  <div className={`w-4.5 h-4.5 rounded-full bg-white transition-transform ${notifications.weeklyReports ? 'translate-x-4.5' : 'translate-x-0'}`}></div>
                </button>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default SettingsPage;
