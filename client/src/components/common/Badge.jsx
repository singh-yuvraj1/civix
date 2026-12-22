import React from 'react';

export const Badge = ({ children, variant = 'default', className = '' }) => {
  const variants = {
    default: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    primary: 'bg-navy-100 text-navy-800 border-navy-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800',
    amber: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800',
    blue: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800',
    rose: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800',
    purple: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800'
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${variants[variant] || variants.default} ${className}`}
    >
      {children}
    </span>
  );
};

export const RoleBadge = ({ role }) => {
  const norm = (role || '').toLowerCase().replace(/_/g, '');
  const config = {
    superadmin: { label: 'Super Admin', variant: 'rose' },
    admin: { label: 'Administrator', variant: 'rose' },
    governmentofficer: { label: 'Gov Head Officer', variant: 'blue' },
    department: { label: 'Dept Officer', variant: 'blue' },
    fieldworker: { label: 'Field Worker', variant: 'amber' },
    citizen: { label: 'Citizen', variant: 'emerald' }
  };

  const item = config[norm] || { label: role, variant: 'default' };

  return <Badge variant={item.variant}>{item.label}</Badge>;
};
