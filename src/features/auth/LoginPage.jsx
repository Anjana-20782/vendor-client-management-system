import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '../../context/AuthContext';
import { FiMail, FiLock, FiEye, FiEyeOff, FiKey, FiArrowRight, FiInfo } from 'react-icons/fi';
import toast from 'react-hot-toast';

// Define the validation schema using Zod
const loginSchema = z.object({
  email: z.string()
    .min(1, { message: 'Email address is required' })
    .email({ message: 'Please enter a valid email address' }),
  password: z.string()
    .min(1, { message: 'Password is required' })
    .min(6, { message: 'Password must be at least 6 characters long' }),
});

const LoginPage = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDevPanel, setShowDevPanel] = useState(true);

  const from = location.state?.from?.pathname || '/dashboard';

  // Redirect if already authenticated
  React.useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  // Set up React Hook Form with Zod resolver
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    }
  });

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      await login(data.email, data.password);
      toast.success('Successfully authenticated!');
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Quick Login Helper for Testing
  const handleQuickLogin = (emailAddress) => {
    setValue('email', emailAddress);
    setValue('password', 'password');
    // Programmatically trigger submission
    handleSubmit(onSubmit)();
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 py-12 transition-colors duration-300 grid-bg relative overflow-hidden">
      
      {/* Background Decorative Blurs */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-indigo-500/10 dark:bg-indigo-500/5 rounded-full blur-[80px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-80 h-80 bg-violet-500/10 dark:bg-violet-500/5 rounded-full blur-[80px] pointer-events-none"></div>

      <div className="w-full max-w-md z-10 space-y-6">
        {/* Main Card */}
        <div className="glass-card p-8 md:p-10 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 shadow-xl">
          
          {/* Brand Logo & Heading */}
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white font-bold text-3xl shadow-lg shadow-indigo-600/20 mb-4 animate-pulse">
              V
            </div>
            <h2 className="font-display font-bold text-3xl tracking-tight text-slate-800 dark:text-slate-100">
              Welcome Back
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 max-w-xs">
              Access the Vendor Client Management Portal to manage your operations.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            
            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 dark:text-slate-500">
                  <FiMail size={18} />
                </span>
                <input
                  type="email"
                  {...register('email')}
                  className={`w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-900 border ${
                    errors.email 
                      ? 'border-red-500 focus:ring-red-500/15 focus:border-red-500' 
                      : 'border-slate-200 dark:border-slate-800 focus:ring-indigo-500/15 focus:border-indigo-500'
                  } rounded-xl text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-4 transition-all text-sm`}
                  placeholder="name@company.com"
                  disabled={isSubmitting}
                />
              </div>
              {errors.email && (
                <p className="text-xs text-red-500 font-medium pl-1 flex items-center gap-1 animate-slide-down">
                  <span className="w-1 h-1 rounded-full bg-red-500 inline-block"></span>
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Password
                </label>
                <a href="#forgot" onClick={(e) => { e.preventDefault(); toast('Password resets are handled in settings (Phase 8)', { icon: '🔑' }); }} className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                  Forgot Password?
                </a>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 dark:text-slate-500">
                  <FiLock size={18} />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  {...register('password')}
                  className={`w-full pl-10 pr-11 py-3 bg-white dark:bg-slate-900 border ${
                    errors.password 
                      ? 'border-red-500 focus:ring-red-500/15 focus:border-red-500' 
                      : 'border-slate-200 dark:border-slate-800 focus:ring-indigo-500/15 focus:border-indigo-500'
                  } rounded-xl text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-4 transition-all text-sm`}
                  placeholder="••••••••"
                  disabled={isSubmitting}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                >
                  {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-500 font-medium pl-1 flex items-center gap-1 animate-slide-down">
                  <span className="w-1 h-1 rounded-full bg-red-500 inline-block"></span>
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-2 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-lg shadow-indigo-600/15 hover:shadow-indigo-600/25 active:scale-[0.98] transition-all text-sm flex items-center justify-center space-x-2 disabled:opacity-75 disabled:pointer-events-none"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Sign In</span>
                  <FiArrowRight size={16} />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Developer Sandbox Panel */}
        {showDevPanel && (
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 shadow-sm space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5 uppercase tracking-wide">
                <FiKey className="text-indigo-500" />
                <span>Developer Sandbox</span>
              </span>
              <button 
                onClick={() => setShowDevPanel(false)}
                className="text-[10px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 underline"
              >
                Hide
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => handleQuickLogin('superadmin@vcms.com')}
                disabled={isSubmitting}
                className="flex items-center justify-between p-2 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-850 border border-slate-100 dark:border-slate-800/60 transition-all text-left group"
              >
                <div>
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">Super Admin</h4>
                  <p className="text-[10px] text-slate-400 font-medium">Sarah Connor (Global Access)</p>
                </div>
                <span className="text-[10px] font-bold bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-400 px-2 py-0.5 rounded-full group-hover:translate-x-0.5 transition-transform">
                  Login
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('admin@vcms.com')}
                disabled={isSubmitting}
                className="flex items-center justify-between p-2 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-850 border border-slate-100 dark:border-slate-800/60 transition-all text-left group"
              >
                <div>
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">Admin</h4>
                  <p className="text-[10px] text-slate-400 font-medium">Marcus Wright (Scoped Vendors)</p>
                </div>
                <span className="text-[10px] font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400 px-2 py-0.5 rounded-full group-hover:translate-x-0.5 transition-transform">
                  Login
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('vendor@vcms.com')}
                disabled={isSubmitting}
                className="flex items-center justify-between p-2 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-850 border border-slate-100 dark:border-slate-800/60 transition-all text-left group"
              >
                <div>
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">Vendor</h4>
                  <p className="text-[10px] text-slate-400 font-medium">Acme Solutions (Scoped Clients)</p>
                </div>
                <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 px-2 py-0.5 rounded-full group-hover:translate-x-0.5 transition-transform">
                  Login
                </span>
              </button>
            </div>

            <div className="flex items-start gap-1.5 p-2 bg-slate-50 dark:bg-slate-950 rounded-lg text-[10px] text-slate-400 dark:text-slate-500">
              <FiInfo className="mt-0.5 shrink-0 text-slate-400" />
              <span>Password for all sandbox accounts is <code className="font-mono bg-slate-200 dark:bg-slate-850 px-1 py-0.2 rounded text-slate-600 dark:text-slate-400">password</code>. Validation schema enforces proper email structure and min-length password.</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginPage;
