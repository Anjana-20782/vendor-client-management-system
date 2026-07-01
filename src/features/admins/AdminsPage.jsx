import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import apiClient from '../../api/apiClient';
import { useAuth } from '../../context/AuthContext';
import { 
  FiShield, FiPlus, FiSearch, FiEdit2, FiTrash2, 
  FiX, FiChevronLeft, FiChevronRight 
} from 'react-icons/fi';
import toast from 'react-hot-toast';

// Schema for Admin form validation
const adminSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters long' }),
  email: z.string().email({ message: 'Please enter a valid email address' }),
  password: z.string().optional().refine(val => !val || val.length >= 6, {
    message: 'Password must be at least 6 characters long if set'
  }),
});

const AdminsPage = () => {
  const { user } = useAuth();
  const [admins, setAdmins] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const itemsPerPage = 5;

  // Load admins from live Express API
  const loadAdmins = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get('/admins', {
        params: {
          page: currentPage,
          limit: itemsPerPage,
          search: searchQuery
        }
      });
      if (response.data?.status === 'success') {
        setAdmins(response.data.data);
        setTotalPages(response.data.pages);
        setTotalCount(response.data.total);
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to fetch admin accounts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdmins();
  }, [currentPage, searchQuery]);

  // Form setup
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(adminSchema),
    defaultValues: { name: '', email: '', password: '' }
  });

  const openCreateModal = () => {
    setEditingAdmin(null);
    reset({ name: '', email: '', password: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (admin) => {
    setEditingAdmin(admin);
    setValue('name', admin.name);
    setValue('email', admin.email);
    setValue('password', ''); 
    setIsModalOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      if (editingAdmin) {
        // Update
        const response = await apiClient.put(`/admins/${editingAdmin.id || editingAdmin._id}`, {
          name: data.name,
          email: data.email
        });
        if (response.data?.status === 'success') {
          toast.success('Administrator updated successfully');
        }
      } else {
        // Create
        if (!data.password) {
          toast.error('Password is required for new administrators');
          return;
        }
        const response = await apiClient.post('/admins', {
          name: data.name,
          email: data.email,
          password: data.password
        });
        if (response.data?.status === 'success') {
          toast.success('New administrator registered');
        }
      }
      loadAdmins();
      setIsModalOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this administrator? All audit records will be kept.')) {
      try {
        const response = await apiClient.delete(`/admins/${id}`);
        if (response.data?.status === 'success') {
          toast.success('Administrator account deleted');
          loadAdmins();
        }
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to delete account');
      }
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      const response = await apiClient.patch(`/admins/${id}/status`);
      if (response.data?.status === 'success') {
        toast.success('Administrator status updated');
        loadAdmins();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  // Reset page on search
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-slate-800 dark:text-slate-100 m-0">
            System Administrators
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Configure administrative accounts. Restricted to Super Admin role.
          </p>
        </div>
        <button 
          onClick={openCreateModal}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/20 transition-all text-sm flex items-center space-x-2 shrink-0"
        >
          <FiPlus />
          <span>Create Admin</span>
        </button>
      </div>

      {/* Main Table Panel */}
      <div className="glass-card rounded-3xl border border-slate-200/40 dark:border-slate-800/40 overflow-hidden">
        
        {/* Search & Statistics */}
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
              placeholder="Search by name or email..."
            />
          </div>
          <div className="text-xs text-slate-505 dark:text-slate-400 font-semibold">
            Showing {admins.length} of {totalCount} Administrators
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="py-16 text-center text-slate-400">
              <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-3"></div>
              <p className="text-xs">Fetching records from server...</p>
            </div>
          ) : admins.length > 0 ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-900/40 text-slate-400 dark:text-slate-500 text-[10px] font-bold uppercase tracking-wider border-b border-slate-100 dark:border-slate-850">
                  <th className="py-4 px-6">Name</th>
                  <th className="py-4 px-6">Email Address</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6">Registered</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-xs text-slate-700 dark:text-slate-300">
                {admins.map((admin) => (
                  <tr key={admin._id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/20 transition-colors">
                    <td className="py-4 px-6 font-semibold text-slate-800 dark:text-slate-200">
                      {admin.name}
                    </td>
                    <td className="py-4 px-6 font-mono text-slate-500 dark:text-slate-400">
                      {admin.email}
                    </td>
                    <td className="py-4 px-6">
                      <button
                        onClick={() => handleToggleStatus(admin._id)}
                        className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-colors ${
                          admin.status === 'active'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/20 dark:border-emerald-900/30 dark:text-emerald-400'
                            : 'bg-slate-100 border-slate-200 text-slate-600 dark:bg-slate-900/40 dark:border-slate-800/60 dark:text-slate-400'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${admin.status === 'active' ? 'bg-emerald-500' : 'bg-slate-400'} inline-block`}></span>
                        <span>{admin.status}</span>
                      </button>
                    </td>
                    <td className="py-4 px-6 text-slate-400">
                      {new Date(admin.createdAt).toLocaleDateString('en-US')}
                    </td>
                    <td className="py-4 px-6 text-right space-x-2">
                      <button
                        onClick={() => openEditModal(admin)}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg transition-colors inline-block"
                        title="Edit Admin"
                      >
                        <FiEdit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(admin._id)}
                        className="p-2 hover:bg-red-50 dark:hover:bg-red-950/20 text-slate-500 hover:text-red-600 dark:hover:text-red-400 rounded-lg transition-colors inline-block"
                        title="Delete Admin"
                      >
                        <FiTrash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-16 text-center">
              <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/20 flex items-center justify-center text-indigo-500 mx-auto mb-4 border border-indigo-200/20 dark:border-indigo-800/30">
                <FiShield size={26} />
              </div>
              <h3 className="font-display font-semibold text-lg text-slate-800 dark:text-slate-200">
                No Administrators Found
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                Try refining your search query or add a new administrator.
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
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-slate-950/40 dark:bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setIsModalOpen(false)}
          ></div>
          
          <div className="w-full max-w-md glass-card rounded-3xl border border-slate-200/50 dark:border-slate-800/50 shadow-2xl relative z-10 p-6 md:p-8 animate-fade-in">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 hover:text-slate-750 dark:hover:text-slate-300 transition-colors"
            >
              <FiX size={18} />
            </button>

            <h3 className="font-display font-bold text-xl text-slate-800 dark:text-slate-100 mb-6">
              {editingAdmin ? 'Edit Administrator Details' : 'Create New Administrator'}
            </h3>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Name Field */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                  Full Name
                </label>
                <input
                  type="text"
                  {...register('name')}
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  placeholder="e.g. John Doe"
                />
                {errors.name && <p className="text-[10px] text-red-500 font-medium">{errors.name.message}</p>}
              </div>

              {/* Email Field */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                  Email Address
                </label>
                <input
                  type="email"
                  {...register('email')}
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  placeholder="name@company.com"
                />
                {errors.email && <p className="text-[10px] text-red-500 font-medium">{errors.email.message}</p>}
              </div>

              {/* Password Field */}
              {!editingAdmin && (
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                    Password
                  </label>
                  <input
                    type="password"
                    {...register('password')}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                    placeholder="••••••••"
                  />
                  {errors.password && <p className="text-[10px] text-red-500 font-medium">{errors.password.message}</p>}
                </div>
              )}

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
                  {editingAdmin ? 'Save Changes' : 'Register Admin'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminsPage;
