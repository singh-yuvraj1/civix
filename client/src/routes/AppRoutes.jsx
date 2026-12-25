import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import { MainLayout } from '../layouts/MainLayout';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { AuthLayout } from '../layouts/AuthLayout';

// Route Guards
import { ProtectedRoute, GuestOnlyRoute } from './ProtectedRoute';
import { RoleRoute } from './RoleRoute';

// Public Pages
import { LandingPage } from '../pages/LandingPage';
import { AboutPage } from '../pages/AboutPage';
import { PublicTransparencyPage } from '../pages/PublicTransparencyPage';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { OAuthCallbackPage } from '../pages/OAuthCallbackPage';
import { NotFoundPage } from '../pages/NotFoundPage';

// Authenticated Pages
import { ProfilePage } from '../pages/ProfilePage';
import { ComplaintDetailsPage } from '../pages/ComplaintDetailsPage';
import { ChangePasswordPage } from '../pages/ChangePasswordPage';
import { CitizenDashboard } from '../pages/dashboards/CitizenDashboard';
import { AdminDashboard } from '../pages/dashboards/AdminDashboard';
import { DepartmentDashboard } from '../pages/dashboards/DepartmentDashboard';
import { FieldWorkerDashboard } from '../pages/dashboards/FieldWorkerDashboard';

export const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Pages with Main Header/Footer Layout */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/transparency" element={<PublicTransparencyPage />} />
      </Route>

      {/* Guest Only Auth Pages (Auto redirects to role dashboard if already signed in) */}
      <Route element={<GuestOnlyRoute />}>
        <Route
          element={
            <AuthLayout
              title="Sign in to your account"
              subtitle="Access your civic dashboard and track municipal resolutions"
            />
          }
        >
          <Route path="/login" element={<LoginPage />} />
        </Route>

        <Route
          element={
            <AuthLayout
              title="Create Citizen Account"
              subtitle="Join Ludhiana's digital civic management platform"
            />
          }
        >
          <Route path="/register" element={<RegisterPage />} />
        </Route>
      </Route>

      {/* OAuth 2.0 Callback Route */}
      <Route
        element={
          <AuthLayout
            title="OAuth Verification"
            subtitle="Authenticating your external identity with CIVIX"
          />
        }
      >
        <Route path="/oauth/callback" element={<OAuthCallbackPage />} />
      </Route>

      {/* First-Login Password Change Page (Protected by auth session) */}
      <Route element={<ProtectedRoute />}>
        <Route
          element={
            <AuthLayout
              title="First-Login Security Setup"
              subtitle="Update your initial administrator-provisioned password"
            />
          }
        >
          <Route path="/change-password" element={<ChangePasswordPage />} />
        </Route>
      </Route>

      {/* Authenticated Dashboard Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          {/* User Profile Page (accessible to any authenticated role) */}
          <Route path="/profile" element={<ProfilePage />} />

          {/* Detailed Complaint Audit & Workflow Page */}
          <Route path="/complaints/:id" element={<ComplaintDetailsPage />} />

          {/* Citizen Dashboard (accessible to citizen, and admin for inspection) */}
          <Route
            path="/citizen/dashboard"
            element={
              <RoleRoute allowedRoles={['CITIZEN', 'citizen', 'SUPER_ADMIN', 'admin']}>
                <CitizenDashboard />
              </RoleRoute>
            }
          />
          <Route
            path="/dashboard/citizen"
            element={
              <RoleRoute allowedRoles={['CITIZEN', 'citizen', 'SUPER_ADMIN', 'admin']}>
                <CitizenDashboard />
              </RoleRoute>
            }
          />

          {/* Super Admin Dashboard (admin only) */}
          <Route
            path="/admin/dashboard"
            element={
              <RoleRoute allowedRoles={['SUPER_ADMIN', 'admin']}>
                <AdminDashboard />
              </RoleRoute>
            }
          />
          <Route
            path="/dashboard/admin"
            element={
              <RoleRoute allowedRoles={['SUPER_ADMIN', 'admin']}>
                <AdminDashboard />
              </RoleRoute>
            }
          />

          {/* Government Head Officer / Department Dashboard */}
          <Route
            path="/government/dashboard"
            element={
              <RoleRoute allowedRoles={['GOVERNMENT_OFFICER', 'department', 'SUPER_ADMIN', 'admin']}>
                <DepartmentDashboard />
              </RoleRoute>
            }
          />
          <Route
            path="/dashboard/department"
            element={
              <RoleRoute allowedRoles={['GOVERNMENT_OFFICER', 'department', 'SUPER_ADMIN', 'admin']}>
                <DepartmentDashboard />
              </RoleRoute>
            }
          />

          {/* Field Worker Dashboard */}
          <Route
            path="/worker/dashboard"
            element={
              <RoleRoute allowedRoles={['FIELD_WORKER', 'field_worker', 'SUPER_ADMIN', 'admin']}>
                <FieldWorkerDashboard />
              </RoleRoute>
            }
          />
          <Route
            path="/dashboard/worker"
            element={
              <RoleRoute allowedRoles={['FIELD_WORKER', 'field_worker', 'SUPER_ADMIN', 'admin']}>
                <FieldWorkerDashboard />
              </RoleRoute>
            }
          />

          {/* Fallback dashboard redirect based on role */}
          <Route path="/dashboard" element={<Navigate to="/profile" replace />} />
        </Route>
      </Route>

      {/* 404 Not Found Page */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};
