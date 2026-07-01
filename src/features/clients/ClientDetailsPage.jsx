import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { mockDb } from '../../api/mockData';
import { useAuth } from '../../context/AuthContext';
import { 
  FiArrowLeft, FiUser, FiMail, FiPhone, FiMapPin, 
  FiCalendar, FiDatabase, FiFileText, FiActivity 
} from 'react-icons/fi';
import toast from 'react-hot-toast';

const ClientDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate API fetch delay
    const fetchClient = async () => {
      setLoading(true);
      await new Promise(r => setTimeout(r, 400));
      const clientData = mockDb.getClientById(id);
      
      // Scoping security check: Ensure the client belongs to the user's scope
      if (clientData) {
        const scopedClients = mockDb.getClients(user);
        const isAuthorized = scopedClients.some(c => c.id === clientData.id);
        if (isAuthorized) {
          setClient(clientData);
        } else {
          toast.error('Unauthorized access to this client profile.');
          navigate('/403', { replace: true });
        }
      }
      setLoading(false);
    };

    fetchClient();
  }, [id, user, navigate]);

  if (loading) {
    return (
      <div className="min-h-[60svh] flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
        <p className="mt-3 text-xs font-semibold text-slate-450 dark:text-slate-500">Loading client profile...</p>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-slate-500 mx-auto mb-4">
          <FiUser size={24} />
        </div>
        <h3 className="font-display font-semibold text-lg text-slate-800 dark:text-slate-200">Client Not Found</h3>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 mb-6">The requested client profile does not exist.</p>
        <button
          onClick={() => navigate('/clients')}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-semibold transition-colors flex items-center space-x-2 mx-auto"
        >
          <FiArrowLeft />
          <span>Back to Portfolio</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Navigation Header */}
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate('/clients')}
          className="p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-600 dark:text-slate-350 rounded-xl transition-all shadow-sm"
        >
          <FiArrowLeft size={18} />
        </button>
        <div>
          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            Client Details
          </span>
          <h2 className="font-display font-bold text-2xl text-slate-800 dark:text-slate-100 m-0">
            {client.clientName}
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="md:col-span-1 space-y-6">
          <div className="glass-card p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 text-center">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-indigo-500/10 to-violet-500/10 dark:from-indigo-500/5 dark:to-violet-500/5 border border-indigo-100 dark:border-indigo-950 flex items-center justify-center text-indigo-500 mx-auto mb-4 shadow-sm">
              <FiUser size={36} />
            </div>
            <h3 className="font-display font-bold text-lg text-slate-800 dark:text-slate-100">
              {client.clientName}
            </h3>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 font-medium">
              ID: <span className="font-mono">{client.id}</span>
            </p>
            <span className={`inline-block px-3 py-1 text-[10px] font-bold rounded-full mt-4 uppercase tracking-wider border ${
              client.status === 'active'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/20 dark:border-emerald-900/30 dark:text-emerald-400'
                : 'bg-slate-100 border-slate-200 text-slate-600 dark:bg-slate-900/40 dark:border-slate-800/60 dark:text-slate-400'
            }`}>
              {client.status}
            </span>
          </div>

          {/* System Scope Metadata */}
          <div className="glass-card p-5 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 space-y-3.5">
            <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-850 pb-2">
              <FiDatabase className="text-indigo-500" />
              <span>System Metadata</span>
            </h4>
            <div className="space-y-2.5 text-xs">
              <div>
                <span className="text-slate-400 dark:text-slate-500 block">Assigned Vendor ID:</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">{client.vendorId}</span>
              </div>
              <div>
                <span className="text-slate-400 dark:text-slate-500 block">Parent Admin ID:</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">{client.adminId}</span>
              </div>
              <div>
                <span className="text-slate-400 dark:text-slate-500 block">Enrollment Date:</span>
                <span className="text-slate-700 dark:text-slate-300 flex items-center gap-1 mt-0.5">
                  <FiCalendar />
                  {new Date(client.createdAt).toLocaleDateString('en-US', { dateStyle: 'long' })}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Profile Info */}
        <div className="md:col-span-2 space-y-6">
          {/* Contact Details */}
          <div className="glass-card p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 space-y-4">
            <h3 className="font-display font-bold text-base text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <FiActivity className="text-indigo-500" />
              <span>Contact Profile</span>
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-center space-x-3 p-3.5 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-850">
                <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 rounded-xl">
                  <FiMail size={16} />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] text-slate-450 dark:text-slate-500 block">Email Address</span>
                  <a href={`mailto:${client.email}`} className="text-xs font-semibold text-slate-800 dark:text-slate-200 hover:underline truncate block">
                    {client.email}
                  </a>
                </div>
              </div>

              <div className="flex items-center space-x-3 p-3.5 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-850">
                <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 rounded-xl">
                  <FiPhone size={16} />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] text-slate-450 dark:text-slate-500 block">Phone Number</span>
                  <a href={`tel:${client.phone}`} className="text-xs font-semibold text-slate-800 dark:text-slate-200 hover:underline truncate block">
                    {client.phone}
                  </a>
                </div>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-3.5 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-850">
              <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 rounded-xl mt-0.5 shrink-0">
                <FiMapPin size={16} />
              </div>
              <div>
                <span className="text-[10px] text-slate-450 dark:text-slate-500 block">Corporate Address</span>
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {client.address}
                </span>
              </div>
            </div>
          </div>

          {/* Internal Notes */}
          <div className="glass-card p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 space-y-3">
            <h3 className="font-display font-bold text-base text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <FiFileText className="text-indigo-500" />
              <span>Internal Operations Notes</span>
            </h3>
            <div className="p-4 bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-850 rounded-2xl">
              <p className="text-xs text-slate-600 dark:text-slate-350 leading-relaxed whitespace-pre-wrap">
                {client.notes || 'No operational notes provided for this client.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientDetailsPage;
