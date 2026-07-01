import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../api/apiClient';
import { useAuth } from '../../context/AuthContext';
import { 
  FiUsers, FiPlus, FiSearch, FiEdit2, FiTrash2, 
  FiX, FiChevronLeft, FiChevronRight, FiEye 
} from 'react-icons/fi';
import toast from 'react-hot-toast';

// Schema for Client form validation
const clientSchema = z.object({
  clientName: z.string().min(2, { message: 'Client name must be at least 2 characters long' }),
  email: z.string().email({ message: 'Please enter a valid email address' }),
  phone: z.string().min(6, { message: 'Phone number must be at least 6 characters' }),
  address: z.string().min(5, { message: 'Address must be at least 5 characters' }),
  status: z.enum(['active', 'inactive']),
  notes: z.string().optional(),
});

const ClientsPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [clients, setClients] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [loading, setLoading] = useState(true);

  const itemsPerPage = 5;
  const isVendor = user?.role === 'vendor';

  // Load clients from live Express API
  const loadClients = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get('/clients', {
        params: {
          page: currentPage,
          limit: itemsPerPage,
          search: searchQuery
        }
      });
      if (response.data?.status === 'success') {
        setClients(response.data.data);
        setTotalPages(response.data.pages);
        setTotalCount(response.data.total);
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to fetch client records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClients();
  }, [currentPage, searchQuery, user]);

  // Form Setup
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(clientSchema),
    defaultValues: { clientName: '', email: '', phone: '', address: '', status: 'active', notes: '' }
  });

  const openCreateModal = () => {
    setEditingClient(null);
    reset({ clientName: '', email: '', phone: '', address: '', status: 'active', notes: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (client, e) => {
    e.stopPropagation(); 
    setEditingClient(client);
    setValue('clientName', client.clientName);
    setValue('email', client.email);
    setValue('phone', client.phone);
    setValue('address', client.address);
    setValue('status', client.status);
    setValue('notes', client.notes || '');
    setIsModalOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      if (editingClient) {
        const response = await apiClient.put(`/clients/${editingClient.id || editingClient._id}`, data);
        if (response.data?.status === 'success') {
          toast.success('Client profile updated');
        }
      } else {
        const response = await apiClient.post('/clients', data);
        if (response.data?.status === 'success') {
          toast.success('New client company registered');
        }
      }
      loadClients();
      setIsModalOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation(); 
    if (window.confirm('Are you sure you want to delete this client?')) {
      try {
        const response = await apiClient.delete(`/clients/${id}`);
        if (response.data?.status === 'success') {
          toast.success('Client profile deleted');
          loadClients();
        }
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to delete client');
      }
    }
  };

  const handleRowClick = (id) => {
    navigate(`/clients/${id}`);
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-slate-800 dark:text-slate-100 m-0">
            Clients Portfolio
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {isVendor 
              ? 'Register and manage your client base. Changes are logged immediately.'
              : 'Viewing registered clients in your scope. Read-only permissions.'
            }
          </p>
        </div>
        {isVendor && (
          <button 
            onClick={openCreateModal}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/20 transition-all text-sm flex items-center space-x-2 shrink-0"
          >
            <FiPlus />
            <span>Register Client</span>
          </button>
        )}
      </div>

      {/* Main Panel */}
      <div className="glass-card rounded-3xl border border-slate-200/40 dark:border-slate-800/40 overflow-hidden">
        
        {/* Search & Stats */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-850/80 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="relative w-full sm:w-80">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
              <FiSearch size={16} />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              placeholder="Search clients by company name..."
            />
          </div>
          <div className="text-xs text-slate-505 dark:text-slate-400 font-semibold">
            Showing {clients.length} of {totalCount} Clients
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="py-16 text-center text-slate-400">
              <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-3"></div>
              <p className="text-xs">Fetching records from server...</p>
            </div>
          ) : clients.length > 0 ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-900/40 text-slate-400 dark:text-slate-500 text-[10px] font-bold uppercase tracking-wider border-b border-slate-100 dark:border-slate-850">
                  <th className="py-4 px-6">Client Name</th>
                  <th className="py-4 px-6">Email Address</th>
                  <th className="py-4 px-6">Phone Number</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-xs text-slate-700 dark:text-slate-300">
                {clients.map((client) => (
                  <tr 
                    key={client._id} 
                    onClick={() => handleRowClick(client._id)}
                    className="hover:bg-slate-50/40 dark:hover:bg-slate-900/20 transition-colors cursor-pointer"
                  >
                    <td className="py-4 px-6 font-semibold text-slate-800 dark:text-slate-200">
                      {client.clientName}
                    </td>
                    <td className="py-4 px-6 font-mono text-slate-500 dark:text-slate-400">
                      {client.email}
                    </td>
                    <td className="py-4 px-6 text-slate-500 dark:text-slate-400">
                      {client.phone}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                        client.status === 'active'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/20 dark:border-emerald-900/30 dark:text-emerald-400'
                          : 'bg-slate-100 border-slate-200 text-slate-600 dark:bg-slate-900/40 dark:border-slate-800/60 dark:text-slate-400'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${client.status === 'active' ? 'bg-emerald-500' : 'bg-slate-400'} inline-block`}></span>
                        <span>{client.status}</span>
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right space-x-2">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleRowClick(client._id); }}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg transition-colors inline-block"
                        title="View Client Profile"
                      >
                        <FiEye size={14} />
                      </button>
                      
                      {isVendor && (
                        <>
                          <button
                            onClick={(e) => openEditModal(client, e)}
                            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg transition-colors inline-block"
                            title="Edit Client"
                          >
                            <FiEdit2 size={14} />
                          </button>
                          <button
                            onClick={(e) => handleDelete(client._id, e)}
                            className="p-2 hover:bg-red-50 dark:hover:bg-red-950/20 text-slate-500 hover:text-red-600 dark:hover:text-red-400 rounded-lg transition-colors inline-block"
                            title="Delete Client"
                          >
                            <FiTrash2 size={14} />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-16 text-center">
              <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/20 flex items-center justify-center text-indigo-500 mx-auto mb-4 border border-indigo-200/20 dark:border-indigo-800/30">
                <FiUsers size={26} />
              </div>
              <h3 className="font-display font-semibold text-lg text-slate-800 dark:text-slate-200">
                No Clients Found
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                {isVendor 
                  ? 'Get started by registering your first client account.'
                  : 'No client accounts are registered under your scoped vendors.'
                }
              </p>
            </div>
          )}
        </div>

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-slate-100 dark:border-slate-850 flex items-center justify-between">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-3 py-1.5 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 disabled:opacity-40 disabled:pointer-events-none transition-all flex items-center space-x-1"
            >
              <FiChevronLeft />
              <span>Previous</span>
            </button>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 disabled:opacity-40 disabled:pointer-events-none transition-all flex items-center space-x-1"
            >
              <span>Next</span>
              <FiChevronRight />
            </button>
          </div>
        )}
      </div>

      {/* Modal Overlay */}
      {isModalOpen && isVendor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-slate-950/40 dark:bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setIsModalOpen(false)}
          ></div>
          
          <div className="w-full max-w-lg glass-card rounded-3xl border border-slate-200/50 dark:border-slate-800/50 shadow-2xl relative z-10 p-6 md:p-8 animate-fade-in">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-555 hover:text-slate-755 dark:hover:text-slate-300 transition-colors"
            >
              <FiX size={18} />
            </button>

            <h3 className="font-display font-bold text-xl text-slate-800 dark:text-slate-100 mb-6">
              {editingClient ? 'Modify Client Profile' : 'Register New Client Account'}
            </h3>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Client Name */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                    Company / Client Name
                  </label>
                  <input
                    type="text"
                    {...register('clientName')}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                    placeholder="e.g. Stark Industries"
                  />
                  {errors.clientName && <p className="text-[10px] text-red-500 font-medium">{errors.clientName.message}</p>}
                </div>

                {/* Email */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                    Client Email
                  </label>
                  <input
                    type="email"
                    {...register('email')}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                    placeholder="contact@client.com"
                  />
                  {errors.email && <p className="text-[10px] text-red-500 font-medium">{errors.email.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Phone */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    {...register('phone')}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                    placeholder="e.g. +1-555-0100"
                  />
                  {errors.phone && <p className="text-[10px] text-red-500 font-medium">{errors.phone.message}</p>}
                </div>

                {/* Status */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                    Operating Status
                  </label>
                  <select
                    {...register('status')}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                  {errors.status && <p className="text-[10px] text-red-500 font-medium">{errors.status.message}</p>}
                </div>
              </div>

              {/* Address */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                  Corporate Address
                </label>
                <input
                  type="text"
                  {...register('address')}
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  placeholder="e.g. 100 Main St, Suite 400"
                />
                {errors.address && <p className="text-[10px] text-red-500 font-medium">{errors.address.message}</p>}
              </div>

              {/* Notes */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                  Internal Notes (Optional)
                </label>
                <textarea
                  {...register('notes')}
                  rows="3"
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-none"
                  placeholder="Billing cycles, key contacts, or specific requests..."
                ></textarea>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-900 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/10 transition-all"
                >
                  {editingClient ? 'Save Changes' : 'Register Client'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientsPage;
