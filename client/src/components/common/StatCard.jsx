import React from 'react';
import { motion } from 'framer-motion';
import { AnimatedCounter, SpotlightCard } from './MotionPrimitives';

export const StatCard = ({ title, value, subtitle, icon: Icon, color = 'emerald' }) => {
  const colorStyles = {
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900',
    blue: 'bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-900',
    amber: 'bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900',
    rose: 'bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-900',
    navy: 'bg-slate-100 text-navy-900 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700'
  };

  return (
    <SpotlightCard
      className="bg-white dark:bg-slate-800/90 rounded-xl border border-slate-200/80 dark:border-slate-700/80 p-5 shadow-sm hover:shadow-md transition-colors duration-200"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">{title}</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
            <AnimatedCounter value={value} duration={1.0} />
          </p>
          {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{subtitle}</p>}
        </div>
        {Icon && (
          <motion.div
            whileHover={{ scale: 1.14, rotate: 6 }}
            transition={{ type: 'spring', stiffness: 300, damping: 14 }}
            className={`p-3 rounded-lg border ${colorStyles[color] || colorStyles.emerald}`}
          >
            <Icon className="w-5 h-5" />
          </motion.div>
        )}
      </div>
    </SpotlightCard>
  );
};
