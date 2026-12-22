import React from 'react';
import { PRIORITY_CONFIG } from '../../constants/categories';

export const PriorityBadge = ({ priority = 'Medium', className = '' }) => {
  const config = PRIORITY_CONFIG[priority] || PRIORITY_CONFIG.Medium;

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider border ${config.color} ${className}`}
    >
      {config.label}
    </span>
  );
};
