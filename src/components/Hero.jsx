import { useEffect, useRef, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, Mail } from 'lucide-react';
import { GithubIcon, LinkedinIcon, YoutubeIcon } from './SocialIcons';
import kelvinPhoto from '../assets/kelvin.jpg';

const TYPED_WORDS = [
  'Full-Stack Developer',
  'AI Project Lead',
  'Mathematics Graduate',
  'Team Leader',
];

function useTypingEffect(words) {
  const [display,  setDisplay]  = useState('');
  const [wordIdx,  setWordIdx]  = useState(0);
  const [charIdx,  setCharIdx]  = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const word = words[wordIdx];
    let timeout;
    if (!deleting && charIdx < word.length) {
      timeout = setTimeout(() => setCharIdx(c => c + 1), 80);
    } else if (!deleting && charIdx === word.length) {
      timeout = setTimeout(() => setDeleting(true), 1800);
    } else if (deleting && charIdx > 0) {
      timeout = setTimeout(() => setCharIdx(c => c - 1), 45);
    } else if (deleting && charIdx === 0) {
      setDeleting(false);
      setWordIdx(i => (i + 1) % words.length);
    }
    setDisplay(word.slice(0, charIdx));
    return () => clearTimeout(timeout);
  }, [charIdx, deleting, wordIdx, words]);

  return display;
}

const IS_MOBILE =
  typeof window !== 'undefined' &&
  (window.matchMedia?.('(max-width: 768px)').matches ||
   window.matchMedia?.('(pointer: coarse)').matches);

const PARTICLES = Array.from({ length: IS_MOBILE ? 8 : 18 }, (_, i) => ({
  w:     2 + (i % 3),
  left:  `${(i * 5.55) % 100}%`,
  top:   `${(i * 7.77) % 100}%`,
  color: i % 3 === 0 ? 'var(--c1)' : i % 3 === 1 ? 'var(--c2)' : 'var(--c3)',
  dur:   3 + (i % 4),
  delay: (i * 0.17) % 3,
}));

// ── 3D tilt card ──────────────────────────────────────────────────────────────
const MAX_TILT    = 18;   // degrees
const SPRING      = 0.12; // lerp factor — lower = more inertia
const RESET_SPEED = 0.08;

function Card3D({ children }) {
  const wrapRef  = useRef(null);
  const rafRef   = useRef(null);
  const tiltRef  = useRef({ rx: 0, ry: 0, tx: 0, ty: 0 }); // current / target
  const mouseRef = useRef({ inside: false, px: 0.5, py: 0.5 });
  const [glare, setGlare] = useState({ x: 50, y: 50, op: 0 });

  const lerp = (a, b, t) => a + (b - a) * t;

  const loop = useCallback(() => {
    rafRef.current = requestAnimationFrame(loop);
    const t = tiltRef.current;
    const m = mouseRef.current;

    const targetRX = m.inside ? (m.py - 0.5) * -MAX_TILT * 2 : 0;
    const targetRY = m.inside ? (m.px - 0.5) *  MAX_TILT * 2 : 0;
    const factor   = m.inside ? SPRING : RESET_SPEED;

    t.rx = lerp(t.rx, targetRX, factor);
    t.ry = lerp(t.ry, targetRY, factor);

    if (wrapRef.current) {
      wrapRef.current.style.transform =
        `perspective(900px) rotateX(${t.rx.toFixed(2)}deg) rotateY(${t.ry.toFixed(2)}deg) scale3d(${m.inside ? 1.03 : 1},${m.inside ? 1.03 : 1},1)`;
    }
  }, []);

  useEffect(() => {
    // Don't run on mobile — touch-tilt is janky
    if (IS_MOBILE) return;
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [loop]);

  const onMouseMove = useCallback((e) => {
    if (IS_MOBILE) return;
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top)  / rect.height;
    mouseRef.current = { inside: true, px, py };
    // Glare follows pointer
    setGlare({ x: px * 100, y: py * 100, op: 0.18 });
  }, []);

  const onMouseLeave = useCallback(() => {
    mouseRef.current.inside = false;
    setGlare(g => ({ ...g, op: 0 }));
  }, []);

  // Touch support — drag to tilt
  const touchRef = useRef(null);
  const onTouchStart = useCallback((e) => {
    const t = e.touches[0];
    touchRef.current = { startX: t.clientX, startY: t.clientY };
  }, []);
  const onTouchMove = useCallback((e) => {
    if (!touchRef.current) return;
    const t = e.touches[0];
    const dx = (t.clientX - touchRef.current.startX) / 60; // -1..1
    const dy = (t.clientY - touchRef.current.startY) / 60;
    tiltRef.current.rx = Math.max(-MAX_TILT, Math.min(MAX_TILT, -dy * MAX_TILT));
    tiltRef.current.ry = Math.max(-MAX_TILT, Math.min(MAX_TILT,  dx * MAX_TILT));
    if (wrapRef.current) {
      const { rx, ry } = tiltRef.current;
      wrapRef.current.style.transform =
        `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(1.03,1.03,1)`;
    }
  }, []);
  const onTouchEnd = useCallback(() => {
    touchRef.current = null;
    mouseRef.current.inside = false;
  }, []);

  return (
    <div
      style={{ perspective: '900px', display: 'inline-block' }}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      <div
        ref={wrapRef}
        style={{
          transformStyle: 'preserve-3d',
          transition: 'box-shadow 0.3s ease',
          willChange: 'transform',
        }}
      >
        {children}

        {/* Specular glare layer */}
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-2xl pointer-events-none"
          style={{
            background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,${glare.op}) 0%, transparent 65%)`,
            transition: 'opacity 0.25s ease',
            zIndex: 10,
          }}
        />
      </div>
    </div>
  );
}

export default function Hero() {
  const typed    = useTypingEffect(TYPED_WORDS);
  const heroRef  = useRef(null);

  const scrollToAbout = () =>
    document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });

  const containerVariants = {
    hidden:  {},
    visible: { transition: { staggerChildren: 0.13 } },
  };
  const itemVariants = {
    hidden:  { opacity: 0, y: 28 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: 'easeOut' } },
  };

  return (
    <section
      id="hero"
      ref={heroRef}
      className="relative min-h-screen flex flex-col justify-center px-6 pt-24 pb-16"
    >
      {/* Background particles */}
      {PARTICLES.map((p, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full pointer-events-none"
          style={{ width: p.w, height: p.w, left: p.left, top: p.top, background: p.color, opacity: 0.35 }}
          animate={{ y: [0, -28, 0], opacity: [0.15, 0.55, 0.15] }}
          transition={{ duration: p.dur, repeat: Infinity, delay: p.delay, ease: 'easeInOut' }}
        />
      ))}

      {/* ── Two-column layout ── */}
      <div className="max-w-7xl mx-auto w-full grid lg:grid-cols-2 gap-12 xl:gap-20 items-center">

        {/* ── LEFT — text content ── */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col items-start"
        >
          {/* Status badge */}
          <motion.div variants={itemVariants} className="mb-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-mono glass neon-border-cyan">
              <motion.span
                animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className="w-2 h-2 rounded-full"
                style={{ background: 'var(--c3)', boxShadow: '0 0 8px var(--c3)' }}
              />
              <span style={{ color: 'var(--c3)' }}>Available for hire</span>
            </div>
          </motion.div>

          {/* Headline */}
          <motion.h1
            variants={itemVariants}
            className="text-4xl sm:text-5xl xl:text-6xl font-black leading-tight mb-3 tracking-tight"
          >
            <span className="text-white/70 font-medium text-2xl sm:text-3xl block mb-1">Hi, I'm</span>
            <span className="text-white">Kelvin Njoroge</span>
          </motion.h1>

          {/* Typing subtitle */}
          <motion.div
            variants={itemVariants}
            className="text-xl sm:text-2xl font-bold mb-5 h-9 flex items-center"
          >
            <span className="text-white/50 mr-2">A</span>
            <span style={{ color: 'var(--c1)', textShadow: '0 0 18px rgba(var(--c1-rgb), 0.38)' }}>{typed}</span>
            <motion.span
              animate={{ opacity: [1, 0, 1] }}
              transition={{ repeat: Infinity, duration: 0.8 }}
              style={{ color: 'var(--c1)' }}
            >|</motion.span>
          </motion.div>

          {/* Description */}
          <motion.p
            variants={itemVariants}
            className="text-base sm:text-lg text-white/50 max-w-xl mb-9 leading-relaxed"
          >
            Bridging <span style={{ color: 'var(--c1)' }}>algorithmic logic</span> with{' '}
            <span style={{ color: 'var(--c1)' }}>full-stack development</span> to ship
            intelligent, high-performance products — from disease simulation models to
            conversational AI healthcare systems.
          </motion.p>

          {/* CTA buttons */}
          <motion.div variants={itemVariants} className="flex flex-wrap gap-4 mb-8">
            <motion.a
              href="#projects"
              onClick={e => { e.preventDefault(); document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' }); }}
              whileHover={{ scale: 1.05, boxShadow: '0 0 28px rgba(var(--c1-rgb), 0.33)' }}
              whileTap={{ scale: 0.97 }}
              className="px-7 py-3.5 rounded-xl font-semibold text-sm transition-all duration-300 animate-neon-pulse"
              style={{
                background: 'rgba(var(--c1-rgb),0.07)',
                border: '1px solid var(--c1)',
                color: 'var(--c1)',
              }}
            >
              View My Work
            </motion.a>
            <motion.a
              href="#contact"
              onClick={e => { e.preventDefault(); document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }); }}
              whileHover={{ scale: 1.05, boxShadow: '0 0 28px rgba(var(--c2b-rgb), 0.33)' }}
              whileTap={{ scale: 0.97 }}
              className="px-7 py-3.5 rounded-xl font-semibold text-sm transition-all duration-300"
              style={{
                background: 'var(--c2b)',
                color: '#fff',
                boxShadow: '0 0 16px rgba(var(--c2b-rgb), 0.21)',
              }}
            >
              Let's Connect
            </motion.a>
          </motion.div>

          {/* Social links */}
          <motion.div variants={itemVariants} className="flex items-center gap-3 mb-10">
            {[
              { icon: GithubIcon,   href: 'https://github.com/Vokeh254',                             label: 'GitHub' },
              { icon: LinkedinIcon, href: 'https://www.linkedin.com/in/kelvin-njoroge-037719271',    label: 'LinkedIn' },
              { icon: YoutubeIcon,  href: 'https://www.youtube.com/@TruCoder_1ob',                        label: 'YouTube' },
              { icon: Mail,         href: 'mailto:njorogekelvin2022@gmail.com',                      label: 'Email' },
            ].map(({ icon: Icon, href, label }) => (
              <motion.a
                key={label}
                href={href}
                target={href.startsWith('http') ? '_blank' : undefined}
                rel="noopener noreferrer"
                whileHover={{ scale: 1.18, color: 'var(--c1)' }}
                className="w-10 h-10 rounded-xl glass flex items-center justify-center transition-all duration-300"
                style={{ color: 'rgba(var(--fg-rgb),0.45)', border: '1px solid rgba(var(--fg-rgb),0.08)' }}
                aria-label={label}
              >
                <Icon size={17} />
              </motion.a>
            ))}
          </motion.div>

          {/* Tech stack pills */}
          <motion.div variants={itemVariants} className="flex flex-wrap gap-2">
            {['React', 'Node.js', 'Python', 'MongoDB', 'Docker', 'NLP / AI', 'Express'].map(tech => (
              <span
                key={tech}
                className="px-3 py-1 rounded-full text-xs font-mono glass"
                style={{ border: '1px solid rgba(var(--c1-rgb),0.14)', color: 'rgba(var(--fg-rgb),0.45)' }}
              >
                {tech}
              </span>
            ))}
          </motion.div>
        </motion.div>

        {/* ── RIGHT — 3D photo card ── */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: 'easeOut' }}
          className="flex justify-center lg:justify-end"
        >
          <Card3D>
            <div className="relative animate-float" style={{ transformStyle: 'preserve-3d' }}>

              {/* Outer ambient glow */}
              <div
                className="absolute -inset-6 rounded-3xl blur-2xl opacity-25 pointer-events-none"
                style={{ background: 'radial-gradient(circle, var(--c1) 0%, transparent 70%)', transform: 'translateZ(-20px)' }}
              />

              {/* Corner accent lines */}
              <div className="absolute -top-3 -left-3 w-8 h-8 pointer-events-none"
                style={{ borderTop: '2px solid var(--c1)', borderLeft: '2px solid var(--c1)', borderRadius: '4px 0 0 0', transform: 'translateZ(8px)' }} />
              <div className="absolute -top-3 -right-3 w-8 h-8 pointer-events-none"
                style={{ borderTop: '2px solid var(--c1)', borderRight: '2px solid var(--c1)', borderRadius: '0 4px 0 0', transform: 'translateZ(8px)' }} />
              <div className="absolute -bottom-3 -left-3 w-8 h-8 pointer-events-none"
                style={{ borderBottom: '2px solid var(--c1)', borderLeft: '2px solid var(--c1)', borderRadius: '0 0 0 4px', transform: 'translateZ(8px)' }} />
              <div className="absolute -bottom-3 -right-3 w-8 h-8 pointer-events-none"
                style={{ borderBottom: '2px solid var(--c1)', borderRight: '2px solid var(--c1)', borderRadius: '0 0 4px 0', transform: 'translateZ(8px)' }} />

              {/* Photo frame */}
              <div
                className="relative overflow-hidden rounded-2xl"
                style={{
                  width: 'clamp(260px, 30vw, 380px)',
                  aspectRatio: '3 / 4',
                  border: '1px solid rgba(var(--c1-rgb),0.25)',
                  boxShadow: '0 0 50px rgba(var(--c1-rgb),0.12), 0 24px 60px rgba(0,0,0,0.6)',
                  transform: 'translateZ(0px)',
                }}
              >
                <img
                  src={kelvinPhoto}
                  alt="Kelvin Njoroge — Full-Stack Developer & AI Project Lead"
                  className="w-full h-full object-cover object-top"
                  loading="eager"
                />
                <div
                  className="absolute bottom-0 left-0 right-0 h-1/3 pointer-events-none"
                  style={{ background: 'linear-gradient(to top, rgba(var(--bg-rgb),0.6), transparent)' }}
                />
              </div>

              {/* Floating badge — role (pops forward) */}
              <motion.div
                animate={{ y: [0, -7, 0] }}
                transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
                className="absolute -bottom-5 -left-5 glass rounded-xl px-4 py-2.5 flex items-center gap-2.5"
                style={{
                  border: '1px solid rgba(var(--c1-rgb),0.3)',
                  boxShadow: '0 0 20px rgba(var(--c1-rgb),0.12)',
                  transform: 'translateZ(40px)',
                }}
              >
                <span className="text-base">🤖</span>
                <div>
                  <p className="text-xs font-bold leading-tight" style={{ color: 'var(--tx-strong)' }}>AI Project Lead</p>
                  <p className="text-[10px] font-mono" style={{ color: 'var(--tx-muted)' }}>JHub Africa</p>
                </div>
              </motion.div>

              {/* Floating badge — education (pops forward) */}
              <motion.div
                animate={{ y: [0, 7, 0] }}
                transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut', delay: 0.5 }}
                className="absolute -top-5 -right-5 glass rounded-xl px-4 py-2.5 flex items-center gap-2.5"
                style={{
                  border: '1px solid rgba(var(--c2b-rgb),0.35)',
                  boxShadow: '0 0 20px rgba(var(--c2b-rgb),0.12)',
                  transform: 'translateZ(40px)',
                }}
              >
                <span className="text-base">📐</span>
                <div>
                  <p className="text-xs font-bold leading-tight" style={{ color: 'var(--tx-strong)' }}>BSc. Math & CS</p>
                  <p className="text-[10px] font-mono" style={{ color: 'var(--tx-muted)' }}>JKUAT</p>
                </div>
              </motion.div>

              {/* Live indicator (floats above photo) */}
              <motion.div
                className="absolute top-4 left-4 flex items-center gap-1.5 px-2.5 py-1 rounded-full"
                style={{
                  background: 'rgba(var(--bg-rgb),0.75)',
                  border: '1px solid rgba(var(--c3-rgb),0.3)',
                  transform: 'translateZ(30px)',
                }}
              >
                <motion.span
                  animate={{ scale: [1, 1.6, 1], opacity: [0.6, 1, 0.6] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: 'var(--c3)', boxShadow: '0 0 6px var(--c3)' }}
                />
                <span className="text-[10px] font-mono" style={{ color: 'var(--c3)' }}>AVAILABLE</span>
              </motion.div>

            </div>
          </Card3D>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.button
        onClick={scrollToAbout}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, y: [0, 8, 0] }}
        transition={{ delay: 1.5, y: { repeat: Infinity, duration: 2 } }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 cursor-pointer"
        style={{ color: 'rgba(var(--fg-rgb),0.25)' }}
        aria-label="Scroll down"
      >
        <span className="text-[10px] font-mono tracking-widest">SCROLL</span>
        <ArrowDown size={15} />
      </motion.button>
    </section>
  );
}
