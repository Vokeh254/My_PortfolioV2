import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import MatrixRain from './MatrixRain';

// ── Mobile detection (constant for the session) ───────────────────────────────
const IS_MOBILE =
  typeof window !== 'undefined' &&
  (window.matchMedia?.('(max-width: 768px)').matches ||
   window.matchMedia?.('(pointer: coarse)').matches);

const REDUCED_MOTION =
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export default function BackgroundBlobs() {
  const { themeId } = useTheme();

  // ── Matrix theme: replace blobs with canvas rain ──────────────────────────
  if (themeId === 'matrix') {
    return (
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <MatrixRain />
      </div>
    );
  }

  // ── All other themes: animated gradient blobs ─────────────────────────────
  const blobs = IS_MOBILE
    ? [
        { size: 340, pos: 'absolute -top-24 -left-24',    accent: 'var(--c1)', opacity: 0.14, dur: 26, anim: { x: [0, 20, 0], y: [0, 26, 0] } },
        { size: 300, pos: 'absolute top-1/2 -right-24',   accent: 'var(--c2)', opacity: 0.10, dur: 30, anim: { x: [0, -24, 0], y: [0, -20, 0] } },
        { size: 280, pos: 'absolute -bottom-24 -left-16', accent: 'var(--c3)', opacity: 0.07, dur: 34, anim: { x: [0, 26, 0], y: [0, 12, 0] } },
      ]
    : [
        { size: 600, pos: 'absolute -top-40 -left-40',    accent: 'var(--c1)', opacity: 0.20, dur: 18, anim: { x: [0, 30, 0], y: [0, 40, 0], scale: [1, 1.1, 1] } },
        { size: 500, pos: 'absolute -top-20 -right-40',   accent: 'var(--c2)', opacity: 0.15, dur: 22, anim: { x: [0, -40, 0], y: [0, 30, 0], scale: [1, 1.15, 1] } },
        { size: 400, pos: 'absolute top-1/2 -left-60',    accent: 'var(--c3)', opacity: 0.10, dur: 26, anim: { x: [0, 50, 0], y: [0, -30, 0], scale: [1, 0.9, 1] } },
        { size: 550, pos: 'absolute bottom-0 -right-40',  accent: 'var(--c1)', opacity: 0.15, dur: 20, anim: { x: [0, -20, 0], y: [0, -50, 0], scale: [1, 1.2, 1] } },
        { size: 450, pos: 'absolute -bottom-40 -left-20', accent: 'var(--c2)', opacity: 0.10, dur: 30, anim: { x: [0, 60, 0], y: [0, 20, 0] } },
      ];

  const staticStyle = IS_MOBILE || REDUCED_MOTION;

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      {/* Grid overlay — desktop only, non-matrix themes */}
      {!IS_MOBILE && (
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(var(--c1-rgb), 1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(var(--c1-rgb), 1) 1px, transparent 1px)
            `,
            backgroundSize: '60px 60px',
          }}
        />
      )}

      {blobs.map((b, i) => (
        <motion.div
          key={i}
          animate={staticStyle ? undefined : b.anim}
          transition={{ repeat: Infinity, duration: b.dur, ease: 'easeInOut' }}
          className={`${b.pos} rounded-full ${IS_MOBILE ? 'blur-2xl' : 'blur-3xl'}`}
          style={{
            width: b.size,
            height: b.size,
            opacity: b.opacity,
            background: `radial-gradient(circle, ${b.accent}, transparent 70%)`,
            willChange: staticStyle ? undefined : 'transform',
          }}
        />
      ))}
    </div>
  );
}
