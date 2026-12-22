import React from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  Search,
  Building2,
  HardHat,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Calendar,
  UserCheck
} from 'lucide-react';
import { RoleBadge } from './Badge';

export const ComplaintTimeline = ({ history = [], currentStatus = 'Submitted' }) => {
  const workflowSteps = [
    { key: 'Submitted', label: 'Submitted', icon: FileText },
    { key: 'Under Review', label: 'Under Review', icon: Search },
    { key: 'Assigned', label: 'Assigned', icon: Building2 },
    { key: 'In Progress', label: 'In Progress', icon: HardHat },
    { key: 'Resolved', label: 'Resolved', icon: CheckCircle2 }
  ];

  const getStepStatus = (stepKey) => {
    const order = ['Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved'];
    const currentIndex = order.indexOf(currentStatus);
    const stepIndex = order.indexOf(stepKey);

    if (currentStatus === 'Rejected') {
      return stepKey === 'Submitted' ? 'completed' : 'rejected';
    }
    if (currentStatus === 'Reopened') {
      return stepIndex <= 2 ? 'completed' : 'reopened';
    }

    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'current';
    return 'upcoming';
  };

  return (
    <div className="space-y-6">
      {/* Workflow Stepper Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm transition-colors">
        <h4 className="text-xs font-bold text-navy-950 dark:text-white uppercase tracking-wider mb-6">
          Lifecycle Progress
        </h4>

        <div className="relative flex items-center justify-between">
          <div className="absolute top-5 left-6 right-6 h-0.5 bg-slate-200 dark:bg-slate-800 -z-0" />

          {workflowSteps.map((step, idx) => {
            const state = getStepStatus(step.key);
            const Icon = step.icon;

            const isDone = state === 'completed';
            const isCurrent = state === 'current';

            return (
              <div key={step.key} className="relative z-10 flex flex-col items-center group">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: idx * 0.1 }}
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs transition-colors shadow-sm ${
                    isDone
                      ? 'bg-emerald-600 text-white'
                      : isCurrent
                      ? 'bg-navy-900 dark:bg-emerald-600 text-white dark:text-white ring-4 ring-emerald-100 dark:ring-emerald-950/60'
                      : 'bg-white dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-700 text-slate-400 dark:text-slate-500'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </motion.div>
                <span
                  className={`text-[11px] font-bold mt-2 text-center whitespace-nowrap ${
                    isCurrent
                      ? 'text-navy-950 dark:text-white font-extrabold'
                      : isDone
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detailed Status Audit History Stream */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4 transition-colors">
        <h4 className="text-xs font-bold text-navy-950 dark:text-white uppercase tracking-wider">
          Activity History & Audit Trail
        </h4>

        {history.length === 0 ? (
          <p className="text-xs text-slate-400 dark:text-slate-500 italic py-4">No activity recorded yet.</p>
        ) : (
          <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-800 space-y-6">
            {history.map((event, idx) => (
              <motion.div
                key={event._id || idx}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2, delay: idx * 0.05 }}
                className="relative"
              >
                {/* Timeline Dot */}
                <span className="absolute -left-[31px] top-1 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900 ring-2 ring-emerald-200 dark:ring-emerald-900/50" />

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-navy-950 dark:text-white text-sm">
                        {event.newStatus}
                      </span>
                      {event.previousStatus && (
                        <span className="text-[11px] text-slate-400 dark:text-slate-400">
                          (from {event.previousStatus})
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400 dark:text-slate-400 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(event.timestamp || event.createdAt).toLocaleString()}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {event.remarks || 'Status update logged.'}
                  </p>

                  <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <UserCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Action by: <strong className="text-slate-700 dark:text-slate-200">{event.updatedByName || 'System'}</strong></span>
                    {event.updatedByRole && (
                      <RoleBadge role={event.updatedByRole} />
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
