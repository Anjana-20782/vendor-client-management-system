import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import ProtectedLayout from '../components/layout/ProtectedLayout';

// Public Pages
import LoginPage from '../features/auth/LoginPage';
import Forbidden from '../components/common/Forbidden';
import NotFound from '../components/common/NotFound';

// Protected Pages
import DashboardPage from '../features/dashboard/DashboardPage';
import AdminsPage from '../features/admins/AdminsPage';
import VendorsPage from '../features/vendors/VendorsPage';
import ClientsPage from '../features/clients/ClientsPage';
import ClientDetailsPage from '../features/clients/ClientDetailsPage';
import ReportsPage from '../features/reports/ReportsPage';
import SettingsPage from '../features/settings/SettingsPage';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/403" element={<Forbidden />} />

      {/* Protected Routes (Wrapped in ProtectedRoute and ProtectedLayout) */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <ProtectedLayout />
          </ProtectedRoute>
        }
      >
        {/* Redirect Root to Dashboard */}
        <Route index element={<Navigate to="/dashboard" replace />} />
        
        {/* Shared Protected Routes */}
        <Route 
          path="dashboard" 
          element={<DashboardPage />} 
        />
        
        <Route 
          path="reports" 
          element={<ReportsPage />} 
        />
        
        <Route 
          path="settings" 
          element={<SettingsPage />} 
        />

        {/* Role-Specific Protected Routes */}
        <Route
          path="admins"
          element={
            <ProtectedRoute allowedRoles={['superadmin']}>
              <AdminsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="vendors"
          element={
            <ProtectedRoute allowedRoles={['superadmin', 'admin']}>
              <VendorsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="clients"
          element={
            <ProtectedRoute allowedRoles={['superadmin', 'admin', 'vendor']}>
              <ClientsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="clients/:id"
          element={
            <ProtectedRoute allowedRoles={['superadmin', 'admin', 'vendor']}>
              <ClientDetailsPage />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Fallback 404 Route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
