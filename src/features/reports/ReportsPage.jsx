import React, { useState, useEffect } from 'react';
import { mockDb } from '../../api/mockData';
import { useAuth } from '../../context/AuthContext';
import { FiBarChart2, FiDownload, FiCalendar, FiActivity, FiShield, FiUsers } from 'react-icons/fi';
import toast from 'react-hot-toast';

const ReportsPage = () => {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [clients, setClients] = useState([]);
  const [vendors, setVendors] = useState([]);
  
  useEffect(() => {
    setLogs(mockDb.getAuditLogs(user));
    setClients(mockDb.getClients(user));
    setVendors(mockDb.getVendors(user));
  }, [user]);

  // Calculate Metrics
  const activeClientsCount = clients.filter(c => c.status === 'active').length;
  const inactiveClientsCount = clients.filter(c => c.status === 'inactive').length;
  const totalClients = clients.length;
  
  // Calculate Active vs Inactive ratio for SVG Pie Chart
  const activePercentage = totalClients > 0 ? (activeClientsCount / totalClients) * 100 : 100;
  const strokeDashoffset = 100 - activePercentage;

  // Group clients by vendor for SVG Bar Chart
  const getClientsByVendorData = () => {
    const counts = {};
    vendors.forEach(v => {
      counts[v.name] = 0;
    });
    
    clients.forEach(c => {
      const vendorObj = vendors.find(v => v.id === c.vendorId);
      if (vendorObj) {
        counts[vendorObj.name] = (counts[vendorObj.name] || 0) + 1;
      }
    });

    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  };

  const chartData = getClientsByVendorData();
  const maxCount = Math.max(...chartData.map(d => d.count), 1);

  // Functional CSV Export
  const handleExportCSV = () => {
    if (clients.length === 0) {
      toast.error('No client records available to export.');
      return;
    }

    try {
      // Create headers
      const headers = ['Client ID', 'Client Name', 'Email', 'Phone', 'Address', 'Status', 'Registered Date'];
      
      // Map rows
      const rows = clients.map(c => [
        c.id,
        `"${c.clientName.replace(/"/g, '""')}"`,
        c.email,
        c.phone,
        `"${c.address.replace(/"/g, '""')}"`,
        c.status,
        c.createdAt
      ]);

      // Combine
      const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
      
      // Trigger browser download
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `clients_report_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success('Report exported successfully! Check your downloads.');
    } catch (err) {
      toast.error('Failed to export CSV: ' + err.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-slate-800 dark:text-slate-100 m-0">
            Reports & Analytics
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Access data summaries, status ratios, and export portfolios.
          </p>
        </div>
        <button 
          onClick={handleExportCSV}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/20 transition-all text-sm flex items-center space-x-2 shrink-0"
        >
          <FiDownload />
          <span>Export Clients CSV</span>
        </button>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Clients per Vendor Bar Chart */}
        <div className="glass-card p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 flex flex-col justify-between">
          <div>
            <h3 className="font-display font-bold text-base text-slate-800 dark:text-slate-100 m-0">
              Clients registered per Vendor
            </h3>
            <p className="text-xs text-slate-555 dark:text-slate-450 mt-0.5">
              Comparative distribution of client allocations.
            </p>
          </div>

          {chartData.length > 0 ? (
            <div className="my-6 space-y-3.5">
              {chartData.map((data, idx) => {
                const percentage = (data.count / maxCount) * 100;
                return (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <span className="truncate max-w-[180px]">{data.name}</span>
                      <span>{data.count} {data.count === 1 ? 'client' : 'clients'}</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-850 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-1000"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-16 text-center text-slate-400 dark:text-slate-500 text-xs">
              No vendor data available to plot.
            </div>
          )}

          <div className="text-[10px] text-slate-400 dark:text-slate-500 flex items-center gap-1">
            <span className="w-2 h-2 rounded bg-indigo-500 inline-block"></span>
            <span>Reflected from live database records</span>
          </div>
        </div>

        {/* Operating Status Ratio Chart */}
        <div className="glass-card p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 flex flex-col justify-between">
          <div>
            <h3 className="font-display font-bold text-base text-slate-800 dark:text-slate-100 m-0">
              Client Operating Status Ratio
            </h3>
            <p className="text-xs text-slate-555 dark:text-slate-450 mt-0.5">
              Active vs Inactive accounts.
            </p>
          </div>

          {totalClients > 0 ? (
            <div className="flex flex-col sm:flex-row items-center justify-around my-6 gap-4">
              {/* Pie Chart SVG */}
              <div className="relative w-32 h-32">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                  {/* Background Circle */}
                  <circle 
                    className="text-slate-100 dark:text-slate-800" 
                    strokeWidth="3" 
                    stroke="currentColor" 
                    fill="transparent" 
                    r="16" 
                    cx="18" 
                    cy="18" 
                  />
                  {/* Active Slice */}
                  <circle 
                    className="text-indigo-500 transition-all duration-1000" 
                    strokeWidth="3" 
                    strokeDasharray="100" 
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    stroke="currentColor" 
                    fill="transparent" 
                    r="16" 
                    cx="18" 
                    cy="18" 
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-lg font-extrabold text-slate-800 dark:text-slate-100 leading-none">
                    {Math.round(activePercentage)}%
                  </span>
                  <span className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mt-0.5">
                    Active
                  </span>
                </div>
              </div>

              {/* Legends */}
              <div className="space-y-2 text-xs">
                <div className="flex items-center space-x-2">
                  <span className="w-3 h-3 rounded-full bg-indigo-500 inline-block"></span>
                  <span className="font-semibold text-slate-700 dark:text-slate-350">
                    Active: {activeClientsCount} ({Math.round(activePercentage)}%)
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="w-3 h-3 rounded-full bg-slate-250 dark:bg-slate-800 inline-block border border-slate-300 dark:border-slate-700"></span>
                  <span className="font-semibold text-slate-700 dark:text-slate-350">
                    Inactive: {inactiveClientsCount} ({100 - Math.round(activePercentage)}%)
                  </span>
                </div>
                <div className="text-[10px] text-slate-400 dark:text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-850">
                  Total Managed Clients: {totalClients}
                </div>
              </div>
            </div>
          ) : (
            <div className="py-16 text-center text-slate-400 dark:text-slate-500 text-xs">
              No client records available to calculate ratios.
            </div>
          )}

          <div className="text-[10px] text-slate-400 dark:text-slate-500 flex items-center gap-1">
            <span className="w-2 h-2 rounded bg-indigo-500 inline-block"></span>
            <span>Real-time aggregation of active status</span>
          </div>
        </div>

      </div>

      {/* Audit Logs Table */}
      <div className="glass-card rounded-3xl border border-slate-200/40 dark:border-slate-800/40 overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-850/80">
          <h3 className="font-display font-bold text-base text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <FiActivity className="text-indigo-500" />
            <span>Audit Activity Trail</span>
          </h3>
        </div>

        <div className="overflow-x-auto">
          {logs.length > 0 ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-900/40 text-slate-400 dark:text-slate-500 text-[10px] font-bold uppercase tracking-wider border-b border-slate-100 dark:border-slate-850">
                  <th className="py-3 px-6">Actor</th>
                  <th className="py-3 px-6">Action Type</th>
                  <th className="py-3 px-6">Target Record</th>
                  <th className="py-3 px-6">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-xs text-slate-700 dark:text-slate-300">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/20 transition-colors">
                    <td className="py-3 px-6">
                      <div className="flex items-center space-x-2">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{log.performedBy}</span>
                        <span className="text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-1.5 py-0.2 rounded-full capitalize">
                          {log.role}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-6">
                      <span className="font-mono text-indigo-600 dark:text-indigo-400 font-semibold bg-indigo-50 dark:bg-indigo-950/25 px-2 py-0.5 rounded-md">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3 px-6">
                      <span className="font-semibold text-slate-750 dark:text-slate-250">
                        [{log.targetType}] {log.targetName}
                      </span>
                    </td>
                    <td className="py-3 px-6 text-slate-400">
                      {new Date(log.timestamp).toLocaleString('en-US', { 
                        dateStyle: 'medium', 
                        timeStyle: 'short' 
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-12 text-center text-slate-400 dark:text-slate-500">
              No audit logs recorded yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
