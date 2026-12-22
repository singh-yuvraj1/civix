import React, { useState } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { RoleBadge } from '../components/common/Badge';
import { NotificationDropdown } from '../components/common/NotificationDropdown';
import { ThemeToggle } from '../context/ThemeContext';
import { ScrollProgressBar } from '../components/common/MotionPrimitives';
import {
  Layers,
  LayoutDashboard,
  Users,
  Building2,
  HardHat,
  FileText,
  User,
  LogOut,
  Menu,
  X,
  MapPin,
  ExternalLink,
  PlusCircle,
  BarChart3,
  CheckCircle,
  Briefcase
} from 'lucide-react';

export const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // Role-specific navigation links
  const getNavLinks = () => {
    const role = (user?.role || '').toLowerCase().replace(/_/g, '');
    if (role === 'superadmin' || role === 'admin') {
      return [
        { name: 'Admin Overview', path: '/admin/dashboard', icon: LayoutDashboard },
        { name: 'All Complaints', path: '/admin/dashboard#complaints', icon: FileText },
        { name: 'Workers Management', path: '/admin/dashboard#workers', icon: HardHat },
        { name: 'Departments', path: '/admin/dashboard#departments', icon: Building2 },
        { name: 'Citizens', path: '/admin/dashboard#citizens', icon: Users },
        { name: 'Analytics', path: '/admin/dashboard#analytics', icon: BarChart3 }
      ];
    }
    if (role === 'governmentofficer' || role === 'department') {
      return [
        { name: 'Overview', path: '/government/dashboard', icon: LayoutDashboard },
        { name: 'Complaints', path: '/government/dashboard#complaints', icon: FileText },
        { name: 'Field Workers', path: '/government/dashboard#workers', icon: HardHat }
      ];
    }
    if (role === 'fieldworker') {
      return [
        { name: 'Work Queue', path: '/worker/dashboard', icon: LayoutDashboard },
        { name: 'Assigned Tasks', path: '/worker/dashboard#tasks', icon: Briefcase },
        { name: 'Resolutions', path: '/worker/dashboard#logs', icon: CheckCircle }
      ];
    }
    return [
      { name: 'Overview', path: '/citizen/dashboard', icon: LayoutDashboard },
      { name: 'My Complaints', path: '/citizen/dashboard#my-complaints', icon: FileText },
      { name: 'Report Issue', path: '/citizen/dashboard#report', icon: PlusCircle }
    ];
  };

  const navLinks = getNavLinks();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex transition-colors duration-150">
      <ScrollProgressBar />
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-navy-950/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-navy-950 dark:bg-slate-900 text-slate-300 transform transition-transform duration-200 ease-in-out lg:translate-x-0 lg:sticky lg:top-0 lg:h-screen lg:self-start flex flex-col border-r border-slate-800 dark:border-slate-800/80 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Sidebar Header */}
        <div className="h-16 px-6 border-b border-slate-800 flex items-center justify-between flex-shrink-0">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <Layers className="w-4 h-4" />
            </div>
            <span className="text-xl font-black text-white tracking-tight">CIVIX</span>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current Location Badge */}
        <div className="px-5 py-3.5 bg-slate-900/60 dark:bg-slate-950/50 border-b border-slate-800/80 flex items-center gap-2 text-xs text-slate-400 flex-shrink-0">
          <MapPin className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
          <span className="truncate">City: <strong>{user?.city || 'Ludhiana'}</strong></span>
        </div>

        {/* Navigation links */}
        <div className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          <p className="px-3 pb-2 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
            {user?.role?.replace('_', ' ')?.toUpperCase()}
          </p>
          {navLinks.map((item) => {
            const Icon = item.icon;
            const [basePath, hashPart] = item.path.split('#');
            const isActive = hashPart
              ? location.pathname === basePath && location.hash === `#${hashPart}`
              : location.pathname === basePath && (!location.hash || location.hash === '#overview');

            return (
              <motion.div
                key={item.name}
                whileHover={{ x: 3 }}
                transition={{ duration: 0.15 }}
              >
                <Link
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800/70 dark:hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.name}</span>
                </Link>
              </motion.div>
            );
          })}

          <div className="pt-4 mt-4 border-t border-slate-800">
            <p className="px-3 pb-2 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
              ACCOUNT
            </p>
            <Link
              to="/profile"
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                location.pathname === '/profile'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800/70 dark:hover:bg-slate-800 hover:text-white'
              }`}
            >
              <User className="w-4 h-4 text-slate-400" />
              <span>Profile</span>
            </Link>
            <Link
              to="/"
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:bg-slate-800/70 dark:hover:bg-slate-800 hover:text-white"
            >
              <ExternalLink className="w-4 h-4 text-slate-400" />
              <span>Public Portal</span>
            </Link>
          </div>
        </div>

        {/* Sidebar Footer User Info */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/40 dark:bg-slate-950/60 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold text-sm flex-shrink-0">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">{user?.name}</p>
                <div className="mt-0.5">
                  <RoleBadge role={user?.role} />
                </div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Navbar */}
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800 px-4 sm:px-6 lg:px-8 flex items-center justify-between sticky top-0 z-30 transition-colors">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2">
              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-md border border-emerald-200 dark:border-emerald-800">
                Ludhiana Municipal Corporation
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <NotificationDropdown />
            <div className="text-right hidden sm:block">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{user?.name}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">{user?.email}</p>
            </div>
            <Link
              to="/profile"
              className="w-8 h-8 rounded-full bg-navy-900 dark:bg-emerald-600 text-white flex items-center justify-center text-xs font-semibold hover:ring-2 hover:ring-emerald-500 transition-all"
              title="View Profile"
            >
              {user?.name?.charAt(0).toUpperCase()}
            </Link>
          </div>
        </header>

        {/* Content Outlet */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto overflow-y-auto">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
};
