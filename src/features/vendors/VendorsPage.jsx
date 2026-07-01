import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import apiClient from '../../api/apiClient';
import { useAuth } from '../../context/AuthContext';
import { 
  FiBriefcase, FiPlus, FiSearch, FiEdit2, FiTrash2, 
  FiX, FiChevronLeft, FiChevronRight, FiFilter 
} from 'react-icons/fi';
import toast from 'react-hot-toast';

// Schema for Vendor form validation
const vendorSchema = z.object({
  name: z.string().min(2, { message: 'Company name must be at least 2 characters long' }),
  email: z.string().email({ message: 'Please enter a valid email address' }),
  password: z.string().optional().refine(val => !val || val.length >= 6, {
    message: 'Password must be at least 6 characters long if set'
  }),
});

const VendorsPage = () => {
  const { user } = useAuth();
  const [vendors, setVendors] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); 
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState(null);
  const [loading, setLoading] = useState(true);

  const itemsPerPage = 5;

  // Load vendors from backend Express API
  const loadVendors = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get('/vendors', {
        params: {
          page: currentPage,
          limit: itemsPerPage,
          search: searchQuery,
          status: statusFilter
        }
      });
      if (response.data?.status === 'success') {
        setVendors(response.data.data);
        setTotalPages(response.data.pages);
        setTotalCount(response.data.total);
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to fetch vendor records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVendors();
  }, [currentPage, searchQuery, statusFilter, user]);

  // Form Setup
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(vendorSchema),
    defaultValues: { name: '', email: '', password: '' }
  });

  const openCreateModal = () => {
    setEditingVendor(null);
    reset({ name: '', email: '', password: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (vendor) => {
    setEditingVendor(vendor);
    setValue('name', vendor.name);
    setValue('email', vendor.email);
    setValue('password', ''); 
    setIsModalOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      if (editingVendor) {
        const response = await apiClient.put(`/vendors/${editingVendor.id || editingVendor._id}`, {
          name: data.name,
          email: data.email
        });
        if (response.data?.status === 'success') {
          toast.success('Vendor profile updated successfully');
        }
      } else {
        if (!data.password) {
          toast.error('Password is required for new vendors');
          return;
        }
        const response = await apiClient.post('/vendors', {
          name: data.name,
          email: data.email,
          password: data.password
        });
        if (response.data?.status === 'success') {
          toast.success('New vendor company registered');
        }
      }
      loadVendors();
      setIsModalOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('WARNING: Deleting this vendor will automatically purge all client portfolios associated with it. Do you wish to proceed?')) {
      try {
        const response = await apiClient.delete(`/vendors/${id}`);
        if (response.data?.status === 'success') {
          toast.success('Vendor and their client portfolio deleted');
          loadVendors();
        }
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to delete vendor');
      }
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      const response = await apiClient.patch(`/vendors/${id}/status`);
      if (response.data?.status === 'success') {
        toast.success('Vendor status updated');
        loadVendors();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-slate-800 dark:text-slate-100 m-0">
            Vendor Directory
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage vendor details. {user?.role === 'admin' ? 'Displaying only your registered vendors.' : 'Displaying global system vendors.'}
          </p>
        </div>
        <button 
          onClick={openCreateModal}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/20 transition-all text-sm flex items-center space-x-2 shrink-0"
        >
          <FiPlus />
          <span>Register Vendor</span>
        </button>
      </div>

      {/* Main Panel */}
      <div className="glass-card rounded-3xl border border-slate-200/40 dark:border-slate-800/40 overflow-hidden">
        
        {/* Search, Filter & Stats */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-850/80 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
            
            {/* Search Input */}
            <div className="relative w-full sm:w-80">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <FiSearch size={16} />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                placeholder="Search vendors by company name..."
              />
            </div>

            {/* Status Filter */}
            <div className="flex items-center space-x-2 w-full sm:w-auto">
              <span className="text-xs text-slate-400 font-medium shrink-0 flex items-center gap-1">
                <FiFilter /> Status:
              </span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-700 dark:text-slate-350 focus:outline-none w-full sm:w-auto"
              >
                <option value="all">All Vendors</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="text-xs text-slate-505 dark:text-slate-400 font-semibold shrink-0">
            Showing {vendors.length} of {totalCount} Vendors
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="py-16 text-center text-slate-400">
              <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-3"></div>
              <p className="text-xs">Fetching records from server...</p>
            </div>
          ) : vendors.length > 0 ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-900/40 text-slate-400 dark:text-slate-500 text-[10px] font-bold uppercase tracking-wider border-b border-slate-100 dark:border-slate-850">
                  <th className="py-4 px-6">Company Name</th>
                  <th className="py-4 px-6">Email Address</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6">Registered</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-xs text-slate-700 dark:text-slate-300">
                {vendors.map((vendor) => (
                  <tr key={vendor._id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/20 transition-colors">
                    <td className="py-4 px-6 font-semibold text-slate-800 dark:text-slate-200">
                      {vendor.name}
                    </td>
                    <td className="py-4 px-6 font-mono text-slate-500 dark:text-slate-400">
                      {vendor.email}
                    </td>
                    <td className="py-4 px-6">
                      <button
                        onClick={() => handleToggleStatus(vendor._id)}
                        className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-colors ${
                          vendor.status === 'active'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/20 dark:border-emerald-900/30 dark:text-emerald-400'
                            : 'bg-slate-100 border-slate-200 text-slate-600 dark:bg-slate-900/40 dark:border-slate-800/60 dark:text-slate-400'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${vendor.status === 'active' ? 'bg-emerald-500' : 'bg-slate-400'} inline-block`}></span>
                        <span>{vendor.status}</span>
                      </button>
                    </td>
                    <td className="py-4 px-6 text-slate-400">
                      {new Date(vendor.createdAt).toLocaleDateString('en-US')}
                    </td>
                    <td className="py-4 px-6 text-right space-x-2">
                      <button
                        onClick={() => openEditModal(vendor)}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg transition-colors inline-block"
                        title="Edit Vendor"
                      >
                        <FiEdit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(vendor._id)}
                        className="p-2 hover:bg-red-50 dark:hover:bg-red-950/20 text-slate-500 hover:text-red-600 dark:hover:text-red-400 rounded-lg transition-colors inline-block"
                        title="Delete Vendor"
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
                <FiBriefcase size={26} />
              </div>
              <h3 className="font-display font-semibold text-lg text-slate-800 dark:text-slate-200">
                No Vendors Found
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                Try adjusting your search criteria, clearing filters, or adding a new vendor.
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
              className="absolute top-4 right-4 p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-555 hover:text-slate-750 dark:hover:text-slate-300 transition-colors"
            >
              <FiX size={18} />
            </button>

            <h3 className="font-display font-bold text-xl text-slate-800 dark:text-slate-100 mb-6">
              {editingVendor ? 'Edit Vendor Company' : 'Register New Vendor Company'}
            </h3>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Name Field */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                  Company Name
                </label>
                <input
                  type="text"
                  {...register('name')}
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  placeholder="e.g. Acme Corp"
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
                  placeholder="vendor@company.com"
                />
                {errors.email && <p className="text-[10px] text-red-500 font-medium">{errors.email.message}</p>}
              </div>

              {/* Password Field */}
              {!editingVendor && (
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
                  {editingVendor ? 'Save Changes' : 'Register Vendor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default VendorsPage;
