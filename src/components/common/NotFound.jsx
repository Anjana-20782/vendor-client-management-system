import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiCompass, FiArrowLeft } from 'react-icons/fi';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-[75svh] flex flex-col items-center justify-center text-center p-6">
      <div className="w-20 h-20 rounded-3xl bg-slate-100 dark:bg-slate-800/60 flex items-center justify-center text-slate-500 mb-6 border border-slate-200/30 dark:border-slate-800/30 shadow-md">
        <FiCompass size={40} className="animate-pulse" />
      </div>
      <h2 className="font-display font-extrabold text-4xl text-slate-800 dark:text-slate-100 tracking-tight">
        Page Not Found
      </h2>
      <p className="text-slate-500 dark:text-slate-400 mt-3 max-w-md text-base leading-relaxed">
        The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
      </p>
      <button
        onClick={() => navigate(-1)}
        className="mt-8 px-6 py-3 bg-slate-800 hover:bg-slate-900 dark:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-xl font-semibold shadow-md transition-all text-sm flex items-center space-x-2"
      >
        <FiArrowLeft size={18} />
        <span>Go Back</span>
      </button>
    </div>
  );
};

export default NotFound;
