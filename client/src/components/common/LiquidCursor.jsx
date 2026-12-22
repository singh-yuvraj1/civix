import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

/**
 * Animated fluid/liquid cursor overlay (desktop pointer devices only).
 * Hides the native system cursor via `html.liquid-cursor-active` so only
 * the single animated liquid cursor appears on screen.
 */
export const LiquidCursor = () => {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hoveringInteractive, setHoveringInteractive] = useState(false);
  const [clicking, setClicking] = useState(false);

  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);

  // Inner core droplet (follows pointer immediately with crisp spring)
  const dotX = useSpring(cursorX, { stiffness: 900, damping: 38 });
  const dotY = useSpring(cursorY, { stiffness: 900, damping: 38 });

  // Outer morphing liquid ring (fluid lag)
  const liquidX = useSpring(cursorX, { stiffness: 220, damping: 20, mass: 0.7 });
  const liquidY = useSpring(cursorY, { stiffness: 220, damping: 20, mass: 0.7 });

  // Trailing soft liquid aura
  const trailX = useSpring(cursorX, { stiffness: 110, damping: 18, mass: 1.1 });
  const trailY = useSpring(cursorY, { stiffness: 110, damping: 18, mass: 1.1 });

  useEffect(() => {
    const isFinePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
    if (!isFinePointer) return;

    setEnabled(true);
    document.documentElement.classList.add('liquid-cursor-active');

    const handleMove = (e) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      setVisible(true);

      const target = e.target;
      const isInteractive = Boolean(
        target?.closest?.('a, button, [role="button"], input, select, textarea, .cursor-pointer')
      );
      setHoveringInteractive(isInteractive);
    };

    const handleDown = () => setClicking(true);
    const handleUp = () => setClicking(false);
    const handleLeave = () => setVisible(false);

    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('mousedown', handleDown);
    window.addEventListener('mouseup', handleUp);
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      document.documentElement.classList.remove('liquid-cursor-active');
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [cursorX, cursorY]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
      style={{ opacity: visible ? 1 : 0, transition: 'opacity 0.15s ease' }}
    >
      {/* Trailing Soft Liquid Aura */}
      <motion.div
        style={{
          x: trailX,
          y: trailY,
          translateX: '-50%',
          translateY: '-50%'
        }}
        animate={{
          scale: clicking ? 0.85 : hoveringInteractive ? 1.55 : 1.05,
          borderRadius: [
            '52% 48% 60% 40% / 45% 58% 42% 55%',
            '40% 60% 45% 55% / 60% 40% 55% 45%',
            '58% 42% 48% 52% / 48% 55% 45% 52%',
            '52% 48% 60% 40% / 45% 58% 42% 55%'
          ]
        }}
        transition={{
          borderRadius: { duration: 4.5, repeat: Infinity, ease: 'easeInOut' },
          scale: { type: 'spring', stiffness: 260, damping: 20 }
        }}
        className="absolute top-0 left-0 w-12 h-12 bg-emerald-400/20 dark:bg-emerald-400/25 blur-[6px]"
      />

      {/* Primary Morphing Liquid Ring */}
      <motion.div
        style={{
          x: liquidX,
          y: liquidY,
          translateX: '-50%',
          translateY: '-50%'
        }}
        animate={{
          scale: clicking ? 0.78 : hoveringInteractive ? 1.45 : 1,
          borderRadius: [
            '50% 50% 50% 50%',
            '63% 37% 54% 46% / 55% 48% 52% 45%',
            '43% 57% 41% 59% / 48% 62% 38% 52%',
            '50% 50% 50% 50%'
          ]
        }}
        transition={{
          borderRadius: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' },
          scale: { type: 'spring', stiffness: 320, damping: 20 }
        }}
        className={`absolute top-0 left-0 w-9 h-9 border-2 backdrop-blur-[1px] transition-colors duration-200 ${
          hoveringInteractive
            ? 'border-emerald-400 bg-emerald-400/20 shadow-[0_0_20px_rgba(16,185,129,0.45)]'
            : 'border-emerald-500/75 dark:border-emerald-400/80 bg-emerald-500/10 shadow-[0_0_12px_rgba(16,185,129,0.25)]'
        }`}
      />

      {/* Center Core Droplet */}
      <motion.div
        style={{
          x: dotX,
          y: dotY,
          translateX: '-50%',
          translateY: '-50%'
        }}
        animate={{
          scale: clicking ? 1.4 : hoveringInteractive ? 0.65 : 1
        }}
        transition={{ type: 'spring', stiffness: 450, damping: 22 }}
        className="absolute top-0 left-0 w-2.5 h-2.5 rounded-full bg-emerald-500 dark:bg-emerald-300 shadow-[0_0_8px_rgba(16,185,129,0.9)]"
      />
    </div>
  );
};
