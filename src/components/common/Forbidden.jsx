import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiAlertTriangle, FiArrowLeft } from 'react-icons/fi';

const Forbidden = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-[75svh] flex flex-col items-center justify-center text-center p-6">
      <div className="w-20 h-20 rounded-3xl bg-amber-50 dark:bg-amber-950/20 flex items-center justify-center text-amber-500 mb-6 border border-amber-200/50 dark:border-amber-900/30 shadow-md shadow-amber-500/5">
        <FiAlertTriangle size={40} />
      </div>
      <h2 className="font-display font-extrabold text-4xl text-slate-800 dark:text-slate-100 tracking-tight">
        Access Denied
      </h2>
      <p className="text-slate-500 dark:text-slate-400 mt-3 max-w-md text-base leading-relaxed">
        You do not have the required permissions to view this page. This action is logged and restricted based on your role.
      </p>
      <button
        onClick={() => navigate('/dashboard')}
        className="mt-8 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/20 transition-all text-sm flex items-center space-x-2"
      >
        <FiArrowLeft size={18} />
        <span>Back to Dashboard</span>
      </button>
    </div>
  );
};

export default Forbidden;
