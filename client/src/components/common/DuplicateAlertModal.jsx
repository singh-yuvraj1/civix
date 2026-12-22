import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ThumbsUp, ArrowRight, X, MapPin } from 'lucide-react';
import { StatusBadge } from './StatusBadge';

export const DuplicateAlertModal = ({
  potentialDuplicates = [],
  onClose,
  onProceedAnyway,
  onSupportExisting
}) => {
  const navigate = useNavigate();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-lg w-full p-6 space-y-5 transition-colors">
        <div className="flex items-start justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-navy-950 dark:text-white">Similar Issue Detected Nearby</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                A matching civic issue has already been reported in this vicinity.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          To accelerate resolution, you can <strong>Support</strong> the existing complaint instead of filing a duplicate report.
        </p>

        {/* Existing Matched Complaints */}
        <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
          {potentialDuplicates.map((dup) => (
            <div
              key={dup._id}
              className="p-3.5 rounded-xl border border-amber-200/80 dark:border-amber-800/60 bg-amber-50/40 dark:bg-amber-950/20 space-y-2 text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-navy-900 dark:text-white">{dup.title}</span>
                <StatusBadge status={dup.status} />
              </div>

              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-[11px]">
                <div className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>{dup.address}</span>
                </div>
                {dup.distanceMeters !== undefined && (
                  <span className="font-semibold text-amber-800 dark:text-amber-300">
                    ~{dup.distanceMeters}m away
                  </span>
                )}
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-amber-200/50 dark:border-amber-800/40">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  {dup.upvotes || 0} Citizens Supporting
                </span>
                <button
                  type="button"
                  onClick={() => onSupportExisting(dup)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-colors"
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  <span>Support Issue</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Actions */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row gap-2 justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
          >
            Review Details
          </button>
          <button
            type="button"
            onClick={onProceedAnyway}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-navy-950 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm transition-colors"
          >
            Proceed with New Report
          </button>
        </div>
      </div>
    </div>
  );
};
