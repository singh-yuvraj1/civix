import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  AnimatePresence,
  animate,
  useScroll,
  useSpring,
  useMotionValue,
  useMotionTemplate,
  useInView,
  useAnimationFrame
} from 'framer-motion';

/**
 * Top Scroll Progress Indicator (Skiper UI style scroll-linked bar)
 */
export const ScrollProgressBar = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 24,
    restDelta: 0.001
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-600 origin-left z-[60] pointer-events-none"
    />
  );
};

/**
 * Smooth numeric counter for dashboard metrics & KPIs.
 */
export const AnimatedCounter = ({ value, duration = 1.0 }) => {
  const isNumeric = typeof value === 'number' && !Number.isNaN(value);
  const [displayValue, setDisplayValue] = useState(isNumeric ? 0 : value);

  useEffect(() => {
    if (!isNumeric) {
      setDisplayValue(value);
      return;
    }

    const controls = animate(0, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplayValue(Math.round(latest))
    });

    return () => controls.stop();
  }, [value, isNumeric, duration]);

  return <>{value !== undefined && value !== null ? displayValue : '-'}</>;
};

/**
 * Slow, springy Letter-by-Letter Bounce reveal + interactive hover pop.
 * Uses outer ref useInView so it NEVER deadlocks and replays on every scroll re-entry.
 */
export const LetterBounceText = ({
  text = '',
  className = '',
  charClassName = '',
  delay = 0.05,
  stagger = 0.052,
  inView = true,
  once = false
}) => {
  const ref = useRef(null);
  const isVisible = useInView(ref, { once, amount: 0.05 });
  const active = inView ? isVisible : true;
  const words = String(text).split(' ');
  let charCursor = 0;

  return (
    <span ref={ref} className={`inline ${className}`} aria-label={text}>
      {words.map((word, wordIdx) => {
        const chars = Array.from(word);
        return (
          <React.Fragment key={wordIdx}>
            <span className="inline-block whitespace-nowrap">
              {chars.map((char, charIdx) => {
                const currentDelay = delay + charCursor * stagger;
                charCursor += 1;

                return (
                  <motion.span
                    key={`${wordIdx}-${charIdx}`}
                    initial={{ opacity: 0, y: 20, scale: 0.7 }}
                    animate={
                      active
                        ? { opacity: 1, y: 0, scale: 1 }
                        : { opacity: 0, y: 20, scale: 0.7 }
                    }
                    whileHover={{
                      y: -7,
                      scale: 1.18,
                      rotate: charIdx % 2 === 0 ? -5 : 5,
                      transition: { type: 'spring', stiffness: 360, damping: 11 }
                    }}
                    transition={{
                      type: 'spring',
                      stiffness: 175,
                      damping: 12,
                      mass: 1.05,
                      delay: active ? currentDelay : 0
                    }}
                    className={`inline-block cursor-default ${charClassName}`}
                  >
                    {char}
                  </motion.span>
                );
              })}
            </span>
            {wordIdx < words.length - 1 && ' '}
          </React.Fragment>
        );
      })}
    </span>
  );
};

/**
 * Editorial clipped Mask-Rise reveal for headings and titles.
 * Measures visibility on the outer un-clipped wrapper so it NEVER gets stuck invisible,
 * and replays every time the user scrolls back to it.
 */
export const MaskRiseText = ({
  text = '',
  className = '',
  wordClassName = '',
  delay = 0.05,
  stagger = 0.1,
  duration = 0.9,
  inView = true,
  once = false,
  mode = 'word'
}) => {
  const ref = useRef(null);
  const isVisible = useInView(ref, { once, amount: 0.05 });
  const active = inView ? isVisible : true;

  if (mode === 'block') {
    return (
      <span ref={ref} className={`inline-block overflow-hidden align-top py-0.5 ${className}`}>
        <motion.span
          initial={{ y: '110%', opacity: 0 }}
          animate={active ? { y: '0%', opacity: 1 } : { y: '110%', opacity: 0 }}
          transition={{ duration, delay: active ? delay : 0, ease: [0.16, 1, 0.3, 1] }}
          className={`inline-block ${wordClassName}`}
        >
          {text}
        </motion.span>
      </span>
    );
  }

  const words = String(text).split(' ');

  return (
    <span ref={ref} className={`inline ${className}`} aria-label={text}>
      {words.map((word, idx) => (
        <React.Fragment key={idx}>
          <span className="inline-block overflow-hidden align-top py-0.5">
            <motion.span
              initial={{ y: '110%', opacity: 0 }}
              animate={active ? { y: '0%', opacity: 1 } : { y: '110%', opacity: 0 }}
              transition={{
                duration,
                delay: active ? delay + idx * stagger : 0,
                ease: [0.16, 1, 0.3, 1]
              }}
              className={`inline-block ${wordClassName}`}
            >
              {word}
            </motion.span>
          </span>
          {idx < words.length - 1 && ' '}
        </React.Fragment>
      ))}
    </span>
  );
};

/**
 * Skiper UI-style 3D Rolling Hover Text for nav links & interactive labels.
 */
export const RollingText = ({ text = '', className = '' }) => {
  return (
    <span className={`relative inline-flex overflow-hidden h-[1.35em] leading-[1.35em] group ${className}`}>
      <span className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full">
        {text}
      </span>
      <span
        aria-hidden="true"
        className="absolute left-0 top-full inline-block text-emerald-600 dark:text-emerald-400 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full"
      >
        {text}
      </span>
    </span>
  );
};

/**
 * Skiper UI-style Interactive Cursor Spotlight Card with scroll-in repeatability.
 */
export const SpotlightCard = ({
  children,
  className = '',
  spotlightColor = 'rgba(16, 185, 129, 0.15)',
  delay = 0,
  onClick
}) => {
  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);

  function handleMouseMove({ currentTarget, clientX, clientY }) {
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  function handleMouseLeave() {
    mouseX.set(-300);
    mouseY.set(-300);
  }

  const background = useMotionTemplate`radial-gradient(280px circle at ${mouseX}px ${mouseY}px, ${spotlightColor}, transparent 80%)`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: false, amount: 0.08 }}
      whileHover={{ y: -4, transition: { duration: 0.22, ease: 'easeOut' } }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      className={`relative overflow-hidden group ${className}`}
    >
      <motion.div
        className="pointer-events-none absolute -inset-px rounded-[inherit] opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-0"
        style={{ background }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
};

/**
 * Skiper UI-style Magnetic Hover wrapper for buttons & interactive pills.
 */
export const MagneticWrapper = ({ children, className = '', strength = 0.25 }) => {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 18 });
  const springY = useSpring(y, { stiffness: 260, damping: 18 });

  const handleMouseMove = (e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    x.set((e.clientX - centerX) * strength);
    y.set((e.clientY - centerY) * strength);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={{ x: springX, y: springY }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileTap={{ scale: 0.96 }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
};

/**
 * Infinite smooth Civic Marquee strip (Skiper UI continuous marquee)
 */
export const CivicMarquee = ({ items = [], speed = 42 }) => {
  return (
    <div className="relative w-full overflow-hidden py-3 select-none">
      <div className="pointer-events-none absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-slate-50 dark:from-slate-950 to-transparent z-10" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-slate-50 dark:from-slate-950 to-transparent z-10" />
      <motion.div
        className="flex gap-4 w-max"
        animate={{ x: ['0%', '-50%'] }}
        transition={{ duration: speed, repeat: Infinity, ease: 'linear' }}
      >
        {[...items, ...items].map((item, idx) => (
          <div
            key={idx}
            className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs text-xs font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>{item}</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
};

/**
 * Ultra-slow Box Marquee (moves stat boxes like HTML <marquee> at speed 0.5 px/frame).
 * Seamless infinite loop using Framer Motion useAnimationFrame.
 */
export const BoxMarquee = ({ children, speed = 0.5, className = '' }) => {
  const trackRef = useRef(null);
  const x = useMotionValue(0);

  useAnimationFrame((_, delta) => {
    if (!trackRef.current) return;
    const halfWidth = trackRef.current.scrollWidth / 2;
    if (!halfWidth) return;

    // Normalize speed relative to 60fps (~16.67ms per frame) so speed = 0.5 feels identical on 60Hz/120Hz displays
    const frameFactor = Math.min(delta / 16.6667, 3);
    let nextX = x.get() - speed * frameFactor;
    if (Math.abs(nextX) >= halfWidth) {
      nextX += halfWidth;
    }
    x.set(nextX);
  });

  return (
    <div className={`relative w-full overflow-hidden py-1 ${className}`}>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-slate-50 dark:from-slate-950 to-transparent z-10" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-slate-50 dark:from-slate-950 to-transparent z-10" />
      <motion.div ref={trackRef} style={{ x }} className="flex gap-4 w-max will-change-transform">
        <div className="flex gap-4 flex-shrink-0">{children}</div>
        <div className="flex gap-4 flex-shrink-0" aria-hidden="true">
          {children}
        </div>
      </motion.div>
    </div>
  );
};

/**
 * Consistent smooth entrance wrapper for pages and tab panels.
 */
export const PageTransition = ({ children, className = '' }) => (
  <motion.div
    initial={{ opacity: 0, y: 14 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -8 }}
    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    className={className}
  >
    {children}
  </motion.div>
);

/**
 * Scrollable, top-safe animated modal wrapper.
 */
export const AnimatedModal = ({ isOpen, onClose, maxWidth = 'max-w-lg', children }) => (
  <AnimatePresence>
    {isOpen && (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.22 }}
        onClick={(e) => {
          if (e.target === e.currentTarget && onClose) onClose();
        }}
        className="fixed inset-0 z-50 overflow-y-auto bg-navy-950/70 backdrop-blur-sm"
      >
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget && onClose) onClose();
          }}
          className="flex min-h-full items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 14 }}
            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            className={`bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl ${maxWidth} w-full p-6 sm:p-8 space-y-5 my-4 transition-colors`}
          >
            {children}
          </motion.div>
        </div>
      </motion.div>
    )}
  </AnimatePresence>
);
