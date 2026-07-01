import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import apiClient from '../../api/apiClient';
import { 
  FiTrendingUp, 
  FiUsers, 
  FiBriefcase, 
  FiShield, 
  FiCalendar, 
  FiActivity,
  FiArrowRight
} from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ admins: 0, vendors: 0, clients: 0 });
  const [recentLogs, setRecentLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load stats and activity logs from live backend API
  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        const [statsResponse, logsResponse] = await Promise.all([
          apiClient.get('/dashboard/summary'),
          apiClient.get('/dashboard/activity-logs')
        ]);

        if (statsResponse.data?.status === 'success') {
          setStats(statsResponse.data.data);
        }
        if (logsResponse.data?.status === 'success') {
          setRecentLogs(logsResponse.data.data.slice(0, 5));
        }
      } catch (error) {
        console.error('Failed to load dashboard metrics', error);
        toast.error('Unable to fetch live metrics. Try reloading.');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  // Determine dashboard layout data
  const getDashboardMeta = () => {
    switch (user?.role) {
      case 'superadmin':
        return {
          title: 'Super Admin Control Center',
          subtitle: 'Global control panel of the VCMS ecosystem.',
          cards: [
            { label: 'System Admins', value: stats.admins, icon: FiShield, path: '/admins', color: 'indigo' },
            { label: 'Total Vendors', value: stats.vendors, icon: FiBriefcase, path: '/vendors', color: 'violet' },
            { label: 'Total Clients', value: stats.clients, icon: FiUsers, path: '/reports', color: 'emerald' },
          ]
        };
      case 'admin':
        return {
          title: 'Admin Operations Hub',
          subtitle: 'Monitor your assigned vendors and client enrollments.',
          cards: [
            { label: 'My Vendors', value: stats.vendors, icon: FiBriefcase, path: '/vendors', color: 'indigo' },
            { label: 'Active Clients', value: stats.clients, icon: FiUsers, path: '/reports', color: 'emerald' },
            { label: 'Verification Rate', value: '100%', icon: FiTrendingUp, path: '/reports', color: 'amber' },
          ]
        };
      case 'vendor':
        return {
          title: 'Vendor Client Desk',
          subtitle: 'Register clients, update details, and view logs.',
          cards: [
            { label: 'My Registered Clients', value: stats.clients, icon: FiUsers, path: '/clients', color: 'emerald' },
            { label: 'Pending Audits', value: '0', icon: FiActivity, path: '/reports', color: 'amber' },
            { label: 'Client Retention', value: '100%', icon: FiTrendingUp, path: '/settings', color: 'indigo' },
          ]
        };
      default:
        return { title: 'Dashboard', subtitle: '', cards: [] };
    }
  };

  const meta = getDashboardMeta();

  // Color mappings
  const getColorClasses = (color) => {
    const maps = {
      indigo: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/30 border-indigo-100 dark:border-indigo-900/30',
      violet: 'text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/30 border-violet-100 dark:border-violet-900/30',
      emerald: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 border-emerald-100 dark:border-emerald-900/30',
      amber: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 border-amber-100 dark:border-amber-900/30'
    };
    return maps[color] || maps.indigo;
  };

  if (loading) {
    return (
      <div className="min-h-[50svh] flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
        <p className="mt-3 text-xs font-semibold text-slate-450 dark:text-slate-500">Retrieving operational statistics...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="glass-card p-6 md:p-8 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden">
        <div className="z-10">
          <div className="flex items-center space-x-2 text-slate-400 dark:text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">
            <FiCalendar />
            <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
          <h2 className="font-display font-bold text-2xl md:text-3xl text-slate-800 dark:text-slate-100 tracking-tight m-0">
            Welcome back, {user?.name}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {meta.subtitle}
          </p>
        </div>
        <span className="z-10 px-3 py-1.5 bg-indigo-600 text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-md shadow-indigo-600/10">
          Role: {user?.role === 'superadmin' ? 'Super Admin' : user?.role}
        </span>
        <div className="absolute top-0 right-0 w-48 h-full bg-gradient-to-l from-indigo-500/5 to-transparent pointer-events-none"></div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {meta.cards.map((card, idx) => {
          const Icon = card.icon;
          const colors = getColorClasses(card.color);
          return (
            <div 
              key={idx}
              onClick={() => navigate(card.path)}
              className="glass-card p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 hover:scale-[1.02] active:scale-[0.99] transition-all duration-300 cursor-pointer group flex flex-col justify-between"
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                    {card.label}
                  </span>
                  <h3 className="font-display font-extrabold text-4.5xl text-slate-800 dark:text-slate-100 mt-2 leading-none">
                    {card.value}
                  </h3>
                </div>
                <div className={`p-3.5 rounded-2xl ${colors} border`}>
                  <Icon size={22} />
                </div>
              </div>
              <div className="mt-6 flex items-center justify-between text-xs font-semibold text-indigo-600 dark:text-indigo-400 group-hover:underline">
                <span>Manage directory</span>
                <FiArrowRight className="translate-x-0 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Analytics & Activity Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* SVG Charts Area */}
        <div className="lg:col-span-2 glass-card p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 flex flex-col justify-between">
          <div>
            <h3 className="font-display font-bold text-lg text-slate-800 dark:text-slate-100 m-0">
              Registration Activity & Growth
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Visual analytics showing client integrations over the quarters.
            </p>
          </div>

          <div className="my-6 flex items-end justify-between h-48 px-4 bg-slate-50/50 dark:bg-slate-900/30 rounded-2xl p-4 border border-slate-100 dark:border-slate-850">
            <div className="flex flex-col items-center flex-1 space-y-2 group">
              <div className="relative w-8 bg-slate-200 dark:bg-slate-800 rounded-lg h-32 flex items-end overflow-hidden">
                <div className="w-full bg-indigo-500 rounded-lg h-[40%] group-hover:bg-indigo-600 transition-all duration-500"></div>
              </div>
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500">Q1</span>
            </div>
            <div className="flex flex-col items-center flex-1 space-y-2 group">
              <div className="relative w-8 bg-slate-200 dark:bg-slate-800 rounded-lg h-32 flex items-end overflow-hidden">
                <div className="w-full bg-indigo-500 rounded-lg h-[65%] group-hover:bg-indigo-600 transition-all duration-500"></div>
              </div>
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500">Q2</span>
            </div>
            <div className="flex flex-col items-center flex-1 space-y-2 group">
              <div className="relative w-8 bg-slate-200 dark:bg-slate-800 rounded-lg h-32 flex items-end overflow-hidden">
                <div className="w-full bg-indigo-500 rounded-lg h-[80%] group-hover:bg-indigo-600 transition-all duration-500"></div>
              </div>
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500">Q3</span>
            </div>
            <div className="flex flex-col items-center flex-1 space-y-2 group">
              <div className="relative w-8 bg-slate-200 dark:bg-slate-800 rounded-lg h-32 flex items-end overflow-hidden">
                <div className="w-full bg-gradient-to-t from-indigo-500 to-violet-500 rounded-lg h-[95%] group-hover:from-indigo-600 group-hover:to-violet-600 transition-all duration-500"></div>
              </div>
              <span className="text-[10px] font-bold text-slate-555 dark:text-slate-400">Current</span>
            </div>
          </div>

          <div className="flex items-center space-x-2 text-[11px] text-slate-400 dark:text-slate-500">
            <span className="w-2.5 h-2.5 rounded bg-indigo-500 inline-block"></span>
            <span>Monthly active client registrations (cumulative)</span>
          </div>
        </div>

        {/* Recent Activity Logs */}
        <div className="lg:col-span-1 glass-card p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 flex flex-col justify-between">
          <div>
            <h3 className="font-display font-bold text-lg text-slate-800 dark:text-slate-100 m-0">
              Audit Trail
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Live updates of administrative operations.
            </p>
          </div>

          <div className="my-5 space-y-4 flex-grow overflow-y-auto max-h-56 pr-1">
            {recentLogs.length > 0 ? (
              recentLogs.map((log) => (
                <div key={log._id} className="flex items-start space-x-3 text-xs">
                  <div className="mt-0.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-555">
                    <FiActivity size={12} />
                  </div>
                  <div className="flex-grow min-w-0">
                    <p className="text-slate-700 dark:text-slate-300 leading-tight">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">{log.performedByName}</span>
                      {' '}{log.action.toLowerCase().replace('_', ' ')}{' '}
                      <span className="font-semibold text-indigo-600 dark:text-indigo-400">{log.targetName}</span>
                    </p>
                    <span className="text-[10px] text-slate-400 dark:text-slate-555">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-slate-400 dark:text-slate-500">
                No recent activity logs.
              </div>
            )}
          </div>

          <button 
            onClick={() => navigate('/reports')}
            className="w-full py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold transition-colors text-center"
          >
            View all activity logs
          </button>
        </div>

      </div>
    </div>
  );
};

export default DashboardPage;
