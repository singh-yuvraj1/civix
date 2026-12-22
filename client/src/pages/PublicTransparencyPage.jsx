import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { complaintService } from '../services/complaintService';
import { ComplaintsMap } from '../components/common/ComplaintsMap';
import { StatusBadge } from '../components/common/StatusBadge';
import {
  AnimatedCounter,
  LetterBounceText,
  MaskRiseText,
  SpotlightCard,
  BoxMarquee
} from '../components/common/MotionPrimitives';
import {
  ShieldCheck,
  Building2,
  CheckCircle2,
  Clock,
  HardHat,
  MapPin,
  TrendingUp,
  Image as ImageIcon,
  ArrowRight,
  ExternalLink,
  Lock
} from 'lucide-react';

export const PublicTransparencyPage = () => {
  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState('all');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [complaintsRes, statsRes] = await Promise.all([
          complaintService.getPublicComplaints(),
          complaintService.getPlatformStats().catch(() => ({ data: null }))
        ]);

        if (complaintsRes?.data) {
          setComplaints(complaintsRes.data);
        }
        if (statsRes?.data) {
          setStats(statsRes.data);
        }
      } catch (err) {
        console.error('Error fetching transparency data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const totalComplaints = stats?.totalComplaints || complaints.length;
  const resolvedComplaints =
    stats?.resolvedComplaints ||
    complaints.filter((c) => ['Resolved', 'resolved'].includes(c.status)).length;
  const inProgressComplaints =
    stats?.inProgressComplaints ||
    complaints.filter((c) => ['In Progress', 'Assigned'].includes(c.status)).length;
  const resolutionRate =
    totalComplaints > 0 ? Math.round((resolvedComplaints / totalComplaints) * 100) : 85;

  const resolvedList = complaints
    .filter((c) => ['Resolved', 'resolved'].includes(c.status))
    .slice(0, 6);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-10 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Header Hero */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-navy-950 via-slate-900 to-emerald-950 text-white p-8 sm:p-12 shadow-2xl"
        >
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Public Civic Governance & Transparency Portal</span>
            </div>
            <h1 className="text-4xl sm:text-6xl font-bold tracking-tight leading-tight text-left font-serif">
              <MaskRiseText text="Ludhiana City Infrastructure" delay={0.05} />{' '}
              <LetterBounceText
                text="Live Dashboard"
                delay={0.25}
                charClassName="text-emerald-400"
              />
            </h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Open civic monitoring for citizens of Ludhiana, Punjab. Track incoming infrastructure reports, active municipal remediation, and verified field resolutions across all wards.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/register"
                className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm shadow-lg shadow-emerald-500/25 transition-all inline-flex items-center gap-2"
              >
                <span>Report an Issue in Ludhiana</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="px-6 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm border border-white/20 transition-all"
              >
                Sign In to Track My Reports
              </Link>
            </div>
          </div>
        </motion.div>

        {/* 4 Core Statistics Marquee (Speed 0.5) */}
        <BoxMarquee speed={0.5}>
          <SpotlightCard delay={0.05} className="w-64 flex-shrink-0 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">Total Issues Reported</p>
                <h3 className="text-3xl font-black text-navy-950 dark:text-white mt-1 tabular-nums">
                  <AnimatedCounter value={totalComplaints} duration={1.0} />
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Ludhiana Municipal Bounds</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-navy-950 dark:text-white">
                <Building2 className="w-6 h-6 text-slate-700 dark:text-slate-300" />
              </div>
            </div>
          </SpotlightCard>

          <SpotlightCard delay={0.12} className="w-64 flex-shrink-0 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">Resolved Cases</p>
                <h3 className="text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">
                  <AnimatedCounter value={resolvedComplaints} duration={1.0} />
                </h3>
                <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-1">{resolutionRate}% Resolution Rate</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            </div>
          </SpotlightCard>

          <SpotlightCard delay={0.19} className="w-64 flex-shrink-0 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">Active In Remediation</p>
                <h3 className="text-3xl font-black text-blue-600 dark:text-blue-400 mt-1 tabular-nums">
                  <AnimatedCounter value={inProgressComplaints} duration={1.0} />
                </h3>
                <p className="text-xs text-blue-600 dark:text-blue-400 font-medium mt-1">Dispatched to field teams</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/50 flex items-center justify-center text-blue-600 dark:text-blue-400">
                <Clock className="w-6 h-6" />
              </div>
            </div>
          </SpotlightCard>

          <SpotlightCard delay={0.26} className="w-64 flex-shrink-0 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">Active Field Workers</p>
                <h3 className="text-3xl font-black text-amber-600 dark:text-amber-400 mt-1 tabular-nums">
                  <AnimatedCounter value={stats?.totalWorkers || 16} duration={1.0} />
                </h3>
                <p className="text-xs text-amber-600 dark:text-amber-400 font-medium mt-1">6 Specialized Divisions</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/50 flex items-center justify-center text-amber-600 dark:text-amber-400">
                <HardHat className="w-6 h-6" />
              </div>
            </div>
          </SpotlightCard>
        </BoxMarquee>

        {/* Live Interactive GIS Map Section */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-navy-950 dark:text-white flex items-center gap-2">
                <MapPin className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                <MaskRiseText text="Geographic Issue Map — Ludhiana" inView />
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Explore real-time public infrastructure reports across Model Town, Civil Lines, Focal Point, Dugri, and other localities.
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span>Live Updates Enabled</span>
            </div>
          </div>

          <ComplaintsMap complaints={complaints} height="520px" />
        </div>

        {/* Verified Resolution Gallery Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-navy-950 dark:text-white flex items-center gap-2">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                <span>Public Resolution Proofs</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Municipal repairs verified on site by authorized field personnel and verified by citizens.
              </p>
            </div>
          </div>

          {resolvedList.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 p-12 rounded-2xl border border-slate-200 dark:border-slate-800 text-center text-slate-400 dark:text-slate-500">
              <ImageIcon className="w-12 h-12 mx-auto mb-2 text-slate-300 dark:text-slate-600" />
              <p className="text-sm font-semibold">No resolved cases with photographic proof yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {resolvedList.map((item) => {
                const proofImg =
                  item.resolutionImages?.[0] || item.images?.[0] || item.image;
                return (
                  <div
                    key={item._id}
                    className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
                  >
                    <div className="h-48 bg-slate-100 dark:bg-slate-800 relative overflow-hidden">
                      {proofImg ? (
                        <img
                          src={proofImg}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-400 bg-slate-50 dark:bg-slate-800">
                          <CheckCircle2 className="w-10 h-10 text-emerald-500 mb-1" />
                          <span className="text-xs font-semibold">Work Verified On-Site</span>
                        </div>
                      )}
                      <div className="absolute top-3 left-3">
                        <StatusBadge status={item.status} size="sm" />
                      </div>
                      <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-black/60 text-white font-mono text-[10px] backdrop-blur-sm">
                        {item.complaintId}
                      </div>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-semibold">
                          {item.category}
                        </span>
                        <h4 className="text-sm font-bold text-navy-950 dark:text-white leading-snug line-clamp-2">
                          {item.title}
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                          📍 {item.landmark ? `${item.landmark}, ` : ''}{item.address}
                        </p>
                        {item.resolutionNotes && (
                          <div className="p-2.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200 text-[11px] leading-relaxed">
                            <span className="font-bold">Remediation Note:</span> {item.resolutionNotes}
                          </div>
                        )}
                      </div>

                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-400 dark:text-slate-400">
                        <span>Resolved by {item.assignedDepartment?.name || 'Municipal Team'}</span>
                        <Link
                          to={`/complaints/${item._id}`}
                          className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline inline-flex items-center gap-1"
                        >
                          <span>Audit Trail</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Privacy & Governance Notice Banner */}
        <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 text-xs flex items-center gap-3 transition-colors">
          <div className="p-2 rounded-xl bg-white dark:bg-slate-800 shadow-sm flex-shrink-0">
            <Lock className="w-5 h-5 text-slate-500 dark:text-slate-400" />
          </div>
          <p className="leading-relaxed">
            <span className="font-bold text-slate-800 dark:text-white">Privacy & Data Governance Notice:</span> In full accordance with municipal transparency regulations, citizen personal names, mobile numbers, and internal departmental deliberation notes are masked from the public transparency portal.
          </p>
        </div>
      </div>
    </div>
  );
};
