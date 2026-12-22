import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Layers, MapPin, Shield, CheckCircle2, Globe } from 'lucide-react';
import { LetterBounceText, RollingText } from './MotionPrimitives';

export const Footer = () => {
  return (
    <footer className="bg-navy-950 dark:bg-slate-950 text-slate-300 pt-16 pb-12 border-t border-slate-800 dark:border-slate-900 transition-colors duration-150">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.15 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-12"
        >
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <motion.div
                whileHover={{ rotate: 12, scale: 1.08 }}
                transition={{ type: 'spring', stiffness: 300, damping: 14 }}
                className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400"
              >
                <Layers className="w-5 h-5" />
              </motion.div>
              <span className="text-2xl font-black tracking-tight text-white">
                <LetterBounceText text="CIVIX" stagger={0.05} />
              </span>
            </div>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              Smart Public Issue Management Platform. Connecting citizens, municipal authorities, departments, and field workers to build cleaner, safer, and accountable cities.
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-400 pt-1">
              <MapPin className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>Location: <strong>Ludhiana, Punjab, India</strong></span>
            </div>
            <div className="flex items-center gap-2 text-xs text-emerald-400">
              <Globe className="w-4 h-4 flex-shrink-0" />
              <span>Multi-city civic management platform</span>
            </div>
          </div>

          {/* Platform Columns */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-emerald-400 transition-colors">
                  Citizen Portal
                </Link>
              </li>
              <li>
                <a href="/#how-it-works" className="hover:text-emerald-400 transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <a href="/#categories" className="hover:text-emerald-400 transition-colors">
                  Issue Categories
                </a>
              </li>
              <li>
                <Link to="/transparency" className="hover:text-emerald-400 transition-colors">
                  Public Transparency
                </Link>
              </li>
            </ul>
          </div>

          {/* Governance */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-4">
              Governance
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/admin/dashboard" className="hover:text-emerald-400 transition-colors">
                  Admin Dashboard
                </Link>
              </li>
              <li>
                <Link to="/government/dashboard" className="hover:text-emerald-400 transition-colors">
                  Department Operations
                </Link>
              </li>
              <li>
                <Link to="/worker/dashboard" className="hover:text-emerald-400 transition-colors">
                  Field Workforce
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-emerald-400 transition-colors">
                  About Platform
                </Link>
              </li>
            </ul>
          </div>

          {/* Trust & Transparency */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-4">
              Security
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li className="flex items-center gap-1.5 text-slate-400">
                <Shield className="w-3.5 h-3.5 text-emerald-400" />
                <span>Encrypted Sessions</span>
              </li>
              <li className="flex items-center gap-1.5 text-slate-400">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Role-Based Access</span>
              </li>
              <li className="text-slate-400">
                Geofenced Accuracy
              </li>
              <li className="text-slate-400">
                Complete Audit Trail
              </li>
            </ul>
          </div>
        </motion.div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-800/80 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} CIVIX. Report. Resolve. Transform.</p>
          <div className="flex items-center gap-6">
            <span>Urban Civic Infrastructure</span>
            <span>•</span>
            <span>Ludhiana Municipal Corporation</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
