import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ROLE_DASHBOARDS } from '../constants/roles';

const normalizeRole = (role) => {
  if (!role) return '';
  const r = role.toString().toLowerCase().replace(/_/g, '');
  if (r === 'superadmin' || r === 'admin') return 'super_admin';
  if (r === 'governmentofficer' || r === 'department') return 'government_officer';
  if (r === 'fieldworker') return 'field_worker';
  if (r === 'citizen') return 'citizen';
  return r;
};

export const RoleRoute = ({ allowedRoles, children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Force password change first if required
  if (user.mustChangePassword) {
    return <Navigate to="/change-password" replace />;
  }

  const userNorm = normalizeRole(user.role);
  const isAllowed = allowedRoles.some((r) => normalizeRole(r) === userNorm);

  if (!isAllowed) {
    // Redirect to user's authorized role dashboard
    const destination = ROLE_DASHBOARDS[user.role] || '/citizen/dashboard';
    return <Navigate to={destination} replace />;
  }

  return children ? children : <Outlet />;
};
