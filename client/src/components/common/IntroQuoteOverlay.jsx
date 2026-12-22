import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers } from 'lucide-react';
import { LetterBounceText, MaskRiseText } from './MotionPrimitives';

/**
 * Full-screen opening quote splash shown for 7 seconds before entering the site.
 */
export const IntroQuoteOverlay = () => {
  const [visible, setVisible] = useState(true);
  const [secondsLeft, setSecondsLeft] = useState(7);

  useEffect(() => {
    const countdown = setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);

    const timer = setTimeout(() => {
      setVisible(false);
    }, 7000);

    return () => {
      clearInterval(countdown);
      clearTimeout(timer);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] bg-navy-950 text-white flex flex-col items-center justify-center px-6 overflow-hidden select-none"
        >
          {/* Animated Ambient Fluid Orbs */}
          <motion.div
            animate={{
              scale: [1, 1.25, 1],
              x: [0, 40, 0],
              y: [0, -30, 0]
            }}
            transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-emerald-500/20 blur-3xl"
          />
          <motion.div
            animate={{
              scale: [1, 1.3, 1],
              x: [0, -40, 0],
              y: [0, 30, 0]
            }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -bottom-24 -right-24 w-[28rem] h-[28rem] rounded-full bg-teal-500/20 blur-3xl"
          />

          <div className="relative z-10 max-w-4xl w-full text-center space-y-8">
            {/* CIVIX Emblem */}
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-3 px-5 py-2 rounded-full bg-emerald-500/15 border border-emerald-400/30 backdrop-blur-md"
            >
              <Layers className="w-5 h-5 text-emerald-400" />
              <span
                className="text-sm font-bold tracking-[0.25em] uppercase text-emerald-300"
                style={{ fontFamily: '"Times New Roman", Times, serif' }}
              >
                CIVIX
              </span>
            </motion.div>

            {/* Main Opening Quote */}
            <h1
              className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-tight text-white text-center"
              style={{ fontFamily: '"Times New Roman", Times, serif' }}
            >
              <span className="text-emerald-400 mr-2">&ldquo;</span>
              <MaskRiseText
                text="Have any complaint, use"
                inView={false}
                delay={0.25}
                duration={1.0}
                stagger={0.14}
              />{' '}
              <LetterBounceText
                text="Civix"
                inView={false}
                delay={0.85}
                stagger={0.08}
                charClassName="text-emerald-400"
              />{' '}
              <MaskRiseText
                text="to fix it"
                inView={false}
                delay={1.35}
                duration={1.0}
                stagger={0.14}
              />
              <span className="text-emerald-400 ml-2">&rdquo;</span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 1.9 }}
              className="text-sm sm:text-base text-slate-400 tracking-wide"
              style={{ fontFamily: '"Times New Roman", Times, serif' }}
            >
              Report. Resolve. Transform.
            </motion.p>

            {/* 7-Second Progress Indicator */}
            <div className="max-w-md mx-auto pt-4 space-y-2.5">
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 7, ease: 'linear' }}
                  className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500 rounded-full"
                />
              </div>
              <p className="text-xs font-mono text-slate-400 tracking-wider">
                Entering CIVIX in <span className="text-emerald-400 font-bold">{secondsLeft}s</span>
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
