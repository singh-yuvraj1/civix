import React from 'react';
import { Clock, AlertTriangle, Flame, CheckCircle2 } from 'lucide-react';

export const SlaCountdownBadge = ({ deadline, status, isEscalated }) => {
  if (['Resolved', 'resolved', 'Rejected', 'rejected'].includes(status)) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
        <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
        <span>Completed</span>
      </span>
    );
  }

  if (isEscalated) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-800 animate-pulse">
        <Flame className="w-3 h-3 text-rose-600 dark:text-rose-400" />
        <span>Escalated (SLA Breached)</span>
      </span>
    );
  }

  if (!deadline) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
        <Clock className="w-3 h-3 text-slate-400" />
        <span>In Window</span>
      </span>
    );
  }

  const now = new Date();
  const target = new Date(deadline);
  const diffMs = target - now;

  if (diffMs <= 0) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
        <AlertTriangle className="w-3 h-3 text-rose-600 dark:text-rose-400" />
        <span>Overdue</span>
      </span>
    );
  }

  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);
  const remHours = diffHours % 24;

  let text = '';
  let colorClass = 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800';

  if (diffDays > 0) {
    text = `${diffDays}d ${remHours}h left`;
  } else {
    text = `${diffHours}h left`;
    if (diffHours < 12) {
      colorClass = 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800';
    }
  }

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${colorClass}`}>
      <Clock className="w-3 h-3" />
      <span>SLA: {text}</span>
    </span>
  );
};
