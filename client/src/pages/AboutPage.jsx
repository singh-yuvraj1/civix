import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LetterBounceText, MaskRiseText, SpotlightCard } from '../components/common/MotionPrimitives';
import {
  MapPin,
  Building,
  Shield,
  Layers,
  CheckCircle2,
  Users,
  Compass,
  FileCode2,
  Lock
} from 'lucide-react';

export const AboutPage = () => {
  return (
    <div className="py-12 sm:py-16 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 transition-colors">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="text-left space-y-4"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
          Civic Governance Architecture & Vision
        </div>
        <h1 className="text-4xl sm:text-6xl font-bold text-navy-950 dark:text-white tracking-tight text-left font-serif leading-tight">
          <MaskRiseText text="Engineering Transparent" delay={0.05} />{' '}
          <LetterBounceText
            text="Civic Governance"
            delay={0.22}
            charClassName="text-emerald-600 dark:text-emerald-400"
          />
        </h1>
        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
          CIVIX transforms urban infrastructure operations through secure citizen reporting and verifiable municipal workflow management.
        </p>
      </motion.div>

      {/* Target City Card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-8 sm:p-10 shadow-sm space-y-6 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-navy-900 dark:bg-slate-800 text-emerald-400 flex items-center justify-center">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-navy-950 dark:text-white">Active Deployment: Ludhiana, Punjab, India</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Commercial & Industrial Capital of Punjab</p>
          </div>
        </div>

        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
          Ludhiana represents one of India’s most dense manufacturing centers, hosting over 1.6 million residents across 95 municipal wards. Due to rapid industrial activity, civic infrastructure encounters substantial continuous load: heavy freight road degradation, water drainage along municipal corridors, and intensive solid waste output.
        </p>
        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
          Deploying in Ludhiana allows CIVIX to tackle real-world municipal complexities under high operational volume. The system coordinates with Municipal Corporation divisions while maintaining geographic decoupling for nationwide scaling.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Service City</p>
            <p className="text-base font-bold text-navy-950 dark:text-white mt-1">Ludhiana, Punjab</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Target Municipal Body</p>
            <p className="text-base font-bold text-navy-950 dark:text-white mt-1">LMC Zones A, B, C & D</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Scalability</p>
            <p className="text-base font-bold text-navy-950 dark:text-white mt-1">Multi-City Across India</p>
          </div>
        </div>
      </motion.div>

      {/* Nationwide Multi-City Architecture */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-navy-950 dark:text-white">
          <MaskRiseText text="Multi-City Extensibility" inView />
        </h2>
        <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
          Every entity in CIVIX carries normalized city references and GeoJSON coordinate models. Adding a new metropolitan area requires no structural database alterations, simply provisioning city-specific municipal departments and administrative roles.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SpotlightCard delay={0.08} className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 transition-colors">
            <div className="space-y-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                <Compass className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-navy-950 dark:text-white">Geographic Scoping</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Spatial 2dsphere indexes allow fast proximity queries. Complaints are bounded to municipal administrative borders.
              </p>
            </div>
          </SpotlightCard>

          <SpotlightCard delay={0.18} className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 transition-colors">
            <div className="space-y-3">
              <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
                <Lock className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-navy-950 dark:text-white">Strict Role Separation</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Public registration strictly provisions Citizen privileges. Administrator, Department Officer, and Field Worker credentials are exclusively provisioned by verified municipal administrators.
              </p>
            </div>
          </SpotlightCard>
        </div>
      </div>

      {/* Role Governance Matrix */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 space-y-6 transition-colors">
        <h2 className="text-2xl font-bold text-navy-950 dark:text-white">
          <MaskRiseText text="Four-Pillar Civic Governance" inView />
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="border border-slate-100 dark:border-slate-800 p-4 rounded-xl bg-slate-50/50 dark:bg-slate-800/40">
            <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Pillar 1</p>
            <h4 className="text-base font-bold text-navy-950 dark:text-white mt-1">Citizen</h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Community members reporting civic issues, submitting geo-tagged photos, and tracking progress directly.
            </p>
          </div>
          <div className="border border-slate-100 dark:border-slate-800 p-4 rounded-xl bg-slate-50/50 dark:bg-slate-800/40">
            <p className="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider">Pillar 2</p>
            <h4 className="text-base font-bold text-navy-950 dark:text-white mt-1">Super Administrator</h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Municipal leadership managing user privileges, departmental structures, system settings, and analytics.
            </p>
          </div>
          <div className="border border-slate-100 dark:border-slate-800 p-4 rounded-xl bg-slate-50/50 dark:bg-slate-800/40">
            <p className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">Pillar 3</p>
            <h4 className="text-base font-bold text-navy-950 dark:text-white mt-1">Government Officer</h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Supervises divisional pipelines (Roads, Waste, Water, Electricity, Drainage) and assigns field crews.
            </p>
          </div>
          <div className="border border-slate-100 dark:border-slate-800 p-4 rounded-xl bg-slate-50/50 dark:bg-slate-800/40">
            <p className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">Pillar 4</p>
            <h4 className="text-base font-bold text-navy-950 dark:text-white mt-1">Field Worker</h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              On-ground municipal crew receiving tasks, logging repair actions, and uploading physical resolution proof.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
