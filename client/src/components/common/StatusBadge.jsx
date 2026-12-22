import React from 'react';
import { STATUS_CONFIG } from '../../constants/categories';

export const StatusBadge = ({ status, className = '' }) => {
  const config = STATUS_CONFIG[status] || {
    label: status || 'Submitted',
    color: 'bg-slate-100 text-slate-700 border-slate-300'
  };

  const isLive = ['In Progress', 'in_progress', 'Assigned'].includes(status);

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border transition-colors shadow-sm ${config.color} ${className}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          isLive
            ? 'bg-blue-500 animate-ping'
            : status === 'Resolved' || status === 'resolved'
            ? 'bg-emerald-500'
            : status === 'Rejected' || status === 'rejected'
            ? 'bg-rose-500'
            : 'bg-amber-500'
        }`}
      />
      <span>{config.label}</span>
    </span>
  );
};
