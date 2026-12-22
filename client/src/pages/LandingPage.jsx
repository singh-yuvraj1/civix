import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import {
  LetterBounceText,
  MaskRiseText,
  SpotlightCard,
  MagneticWrapper,
  CivicMarquee,
  RollingText
} from '../components/common/MotionPrimitives';
import { complaintService } from '../services/complaintService';
import { ISSUE_CATEGORIES } from '../constants/categories';
import {
  Car,
  Trash2,
  Droplets,
  Zap,
  Waves,
  Building2,
  CheckCircle2,
  ArrowRight,
  ShieldAlert,
  Clock,
  Sparkles,
  MapPin,
  Users2,
  BarChart,
  Layers,
  HardHat
} from 'lucide-react';

export const LandingPage = () => {
  const { user, isAuthenticated } = useAuth();
  const [stats, setStats] = useState({
    totalComplaints: 0,
    resolvedComplaints: 0,
    pendingComplaints: 0,
    totalCitizens: 0
  });

  const categoryIcons = {
    Roads: Car,
    'Waste Management': Trash2,
    'Water Supply': Droplets,
    Electricity: Zap,
    Drainage: Waves,
    'Public Infrastructure': Building2
  };

  const getDashboardLink = () => {
    if (!isAuthenticated || !user) return '/register';
    switch (user.role) {
      case 'admin':
        return '/dashboard/admin';
      case 'department':
        return '/dashboard/department';
      case 'field_worker':
        return '/dashboard/worker';
      default:
        return '/dashboard/citizen';
    }
  };

  return (
    <div className="space-y-24 pb-20 transition-colors">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-32 bg-gradient-to-b from-white via-slate-50 to-slate-100/60 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Headlines & Action */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.15 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7 space-y-8"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: false, amount: 0.2 }}
                transition={{ duration: 0.6, delay: 0.08 }}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/80 text-xs font-semibold text-emerald-800 dark:text-emerald-300 shadow-sm"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Ludhiana Smart Civic Infrastructure Platform</span>
              </motion.div>

              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-navy-950 dark:text-white tracking-tight leading-[1.08] text-left font-serif">
                <MaskRiseText text="Making Every City Better," delay={0.1} duration={0.95} stagger={0.11} />{' '}
                <LetterBounceText
                  text="One Report at a Time."
                  delay={0.42}
                  stagger={0.052}
                  charClassName="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500 dark:from-emerald-400 dark:to-teal-300"
                />
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.2 }}
                transition={{ duration: 0.75, delay: 0.3 }}
                className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed"
              >
                Report public infrastructure problems, track their progress and help build cleaner, safer and smarter communities. Connecting citizens, municipal departments, and field responders on one transparent platform.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.2 }}
                transition={{ duration: 0.7, delay: 0.4 }}
                className="flex flex-col sm:flex-row gap-4 pt-2"
              >
                <MagneticWrapper>
                  <Link
                    to={getDashboardLink()}
                    className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-base shadow-md hover:shadow-lg hover:shadow-emerald-500/20 transition-all group w-full sm:w-auto"
                  >
                    <span>Report an Issue</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </MagneticWrapper>
                <MagneticWrapper>
                  <a
                    href="#how-it-works"
                    className="inline-flex items-center justify-center px-7 py-3.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-base border border-slate-300 dark:border-slate-700 shadow-sm transition-all"
                  >
                    <RollingText text="Explore How It Works" />
                  </a>
                </MagneticWrapper>
              </motion.div>

              {/* Trust Indicators */}
              <div className="pt-6 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-3 gap-6 text-slate-600 dark:text-slate-400 text-xs">
                <div>
                  <p className="font-bold text-base text-navy-900 dark:text-white">4 Roles</p>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">Strict role separation</p>
                </div>
                <div>
                  <p className="font-bold text-base text-navy-900 dark:text-white">GeoJSON</p>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">Precise GIS mapping</p>
                </div>
                <div>
                  <p className="font-bold text-base text-navy-900 dark:text-white">Encrypted</p>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">Secure authentication</p>
                </div>
              </div>
            </motion.div>

            {/* Right Column: Hero Visual Card */}
            <motion.div
              initial={{ opacity: 0, x: 20, scale: 0.97 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5"
            >
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                className="relative"
              >
                <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-emerald-500 to-navy-900 opacity-20 blur-xl"></div>
                <div className="relative bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden p-6 space-y-5 transition-colors">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                      <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                      <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 ml-2">Civic Incident Dispatch</span>
                    </div>
                    <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                      Live City Feed
                    </span>
                  </div>

                  {/* Incident Sample 1 */}
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-navy-900 dark:text-white">Pothole Cluster #LMC-8921</span>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-950/60 px-2 py-0.5 rounded">
                        In Progress
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">Model Town Market Turn, Ludhiana</p>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-400 pt-1">
                      <span>Assigned: Roads Department</span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-medium">Worker Dispatched</span>
                    </div>
                  </div>

                  {/* Incident Sample 2 */}
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-navy-900 dark:text-white">Water Pipe Rupture #LMC-8922</span>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 rounded">
                        Resolved
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">Block E, BRS Nagar, Ludhiana</p>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-400 pt-1">
                      <span>Sanitation & Water Board</span>
                      <span className="text-slate-500 dark:text-slate-400">Verified by Citizen</span>
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-navy-900 dark:bg-slate-800 text-white flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-emerald-400" />
                      <span>GPS Coordinates Verified</span>
                    </div>
                    <span className="text-emerald-400 font-semibold font-mono">30.9010° N, 75.8573° E</span>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SKIPER-STYLE LIVE CIVIC CORRIDOR MARQUEE */}
      <div className="border-b border-slate-200/70 dark:border-slate-800/70 bg-slate-50/80 dark:bg-slate-950 py-2">
        <CivicMarquee
          speed={30}
          items={[
            'Model Town Ward',
            'Road Maintenance Division',
            'Civil Lines Zone',
            'Drainage & Flood Control',
            'Sarabha Nagar Market',
            'Water Supply Network',
            'Focal Point Industrial Corridor',
            'Streetlight Electrical Grid',
            'Dugri Urban Estate',
            'Sanitation & Waste Management',
            'Pakhowal Road',
            'BRS Nagar',
            'Haibowal Kalan',
            'Shimlapuri'
          ]}
        />
      </div>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="text-left max-w-3xl space-y-3 mb-14">
          <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">
            Streamlined Civic Workflow
          </p>
          <h2 className="text-4xl sm:text-5xl font-bold text-navy-950 dark:text-white tracking-tight text-left font-serif">
            <MaskRiseText text="How" inView />{' '}
            <LetterBounceText
              text="CIVIX"
              inView
              delay={0.1}
              charClassName="text-emerald-600 dark:text-emerald-400"
            />{' '}
            <MaskRiseText text="Works" inView delay={0.18} />
          </h2>
          <p className="text-slate-600 dark:text-slate-300 text-base">
            From the moment you spot a civic hazard to official on-site verification, every step is transparent and tracked.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            {
              step: '01',
              title: 'Identify a Public Issue',
              desc: 'Notice a pothole, open manhole, garbage pile, or dark streetlight in your neighborhood.',
              icon: ShieldAlert
            },
            {
              step: '02',
              title: 'Report with Details',
              desc: 'Submit complaint category, address, GeoJSON coordinates, and photo evidence in seconds.',
              icon: Layers
            },
            {
              step: '03',
              title: 'Authority Assignment',
              desc: 'Municipal administrators route the ticket to the specialized department and field responder.',
              icon: Users2
            },
            {
              step: '04',
              title: 'Track Until Resolution',
              desc: 'Receive live updates as work progresses and review resolution notes upon completion.',
              icon: CheckCircle2
            }
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <SpotlightCard
                key={idx}
                delay={idx * 0.12}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm hover:shadow-lg transition-shadow relative"
              >
                <div className="text-3xl font-black text-slate-200 dark:text-slate-700 mb-4">{item.step}</div>
                <motion.div
                  whileHover={{ rotate: 10, scale: 1.12 }}
                  transition={{ type: 'spring', stiffness: 280, damping: 14 }}
                  className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4"
                >
                  <Icon className="w-6 h-6" />
                </motion.div>
                <h3 className="text-lg font-bold text-navy-950 dark:text-white mb-2">{item.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{item.desc}</p>
              </SpotlightCard>
            );
          })}
        </div>
      </section>

      {/* ISSUE CATEGORIES */}
      <section id="categories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="text-left max-w-3xl space-y-3 mb-14">
          <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">
            Civic Domains
          </p>
          <h2 className="text-4xl sm:text-5xl font-bold text-navy-950 dark:text-white tracking-tight text-left font-serif">
            <MaskRiseText text="Supported Complaint Categories" inView />
          </h2>
          <p className="text-slate-600 dark:text-slate-300 text-base">
            Targeted categorization ensures complaints are instantly routed to the correct municipal division.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ISSUE_CATEGORIES.map((cat, idx) => {
            const Icon = categoryIcons[cat.id] || Building2;
            return (
              <SpotlightCard
                key={cat.id}
                delay={idx * 0.09}
                className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm hover:border-emerald-300 dark:hover:border-emerald-700 hover:shadow-lg transition-colors"
              >
                <div className="space-y-3">
                  <motion.div
                    whileHover={{ scale: 1.12, rotate: -6 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 14 }}
                    className="w-10 h-10 rounded-lg bg-navy-900 dark:bg-slate-800 text-emerald-400 flex items-center justify-center"
                  >
                    <Icon className="w-5 h-5" />
                  </motion.div>
                  <h3 className="text-base font-bold text-navy-950 dark:text-white">{cat.name}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{cat.description}</p>
                  <div className="pt-2">
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Municipal Division Active
                    </span>
                  </div>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      </section>

      {/* WHY CIVIX */}
      <section className="bg-navy-950 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-left max-w-3xl space-y-3 mb-14">
            <p className="text-xs font-bold text-emerald-400 uppercase tracking-widest">
              Built for Real Governance
            </p>
            <h2 className="text-4xl sm:text-5xl font-bold tracking-tight text-left font-serif">
              <MaskRiseText text="Why Cities Choose" inView />{' '}
              <LetterBounceText
                text="CIVIX"
                inView
                delay={0.15}
                charClassName="text-emerald-400"
              />
            </h2>
            <p className="text-slate-400 text-base">
              Replacing fragmented paperwork and manual calls with centralized, auditable civic intelligence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                title: 'Transparent Tracking',
                desc: 'Citizens follow each milestone with status updates rather than wondering if complaints were lost in transit.'
              },
              {
                title: 'Inter-Agency Synergy',
                desc: 'Bridge communication gaps between sanitation, roads, and electricity boards through a single dashboard.'
              },
              {
                title: 'Faster Resolution',
                desc: 'Field workers receive direct dispatch alerts with GPS coordinates, reducing turn-around time.'
              },
              {
                title: 'Department Accountability',
                desc: 'Administrators view objective resolution metrics to reward high performers and clear bottlenecks.'
              }
            ].map((feature, i) => (
              <SpotlightCard
                key={i}
                delay={i * 0.12}
                spotlightColor="rgba(16, 185, 129, 0.22)"
                className="bg-slate-900/60 border border-slate-800 hover:border-emerald-700/60 rounded-2xl p-6 transition-colors"
              >
                <div className="space-y-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-sm">
                    {i + 1}
                  </div>
                  <h3 className="text-lg font-bold text-white">{feature.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{feature.desc}</p>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-3xl p-8 sm:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl">
          <div className="space-y-3 max-w-2xl text-center md:text-left">
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              <MaskRiseText text="Ready to improve your city?" inView />
            </h3>
            <p className="text-emerald-100 text-sm sm:text-base leading-relaxed">
              Create a free citizen account in under a minute to report local issues in Ludhiana and participate in urban transformation.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <Link
              to="/register"
              className="px-6 py-3 rounded-xl bg-white text-emerald-800 font-bold text-sm text-center shadow hover:bg-slate-50 transition-all"
            >
              Register Citizen Account
            </Link>
            <Link
              to="/login"
              className="px-6 py-3 rounded-xl bg-emerald-800/60 hover:bg-emerald-800 text-white font-bold text-sm text-center border border-emerald-400/30 transition-all"
            >
              Sign In to Portal
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
