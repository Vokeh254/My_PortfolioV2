import { useRef, useState } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { ExternalLink, Star, ChevronDown, ChevronUp } from 'lucide-react';
import { GithubIcon } from './SocialIcons';

// ─── Distinct palette for the first 6 featured cards ─────────────────────────
const FEATURED_PALETTE = [
  { accent: 'var(--c1)',  rgb: 'var(--c1-rgb)' },   // 1 – cyan
  { accent: 'var(--c2)',  rgb: 'var(--c2-rgb)' },   // 2 – violet
  { accent: 'var(--c3)',  rgb: 'var(--c3-rgb)' },   // 3 – neon green
  { accent: 'var(--x1)',  rgb: 'var(--x1-rgb)' },   // 4 – orange
  { accent: 'var(--x2)',  rgb: 'var(--x2-rgb)' },   // 5 – hot pink
  { accent: 'var(--x3)',  rgb: 'var(--x3-rgb)' },   // 6 – gold
];

const PROJECTS = [
  // ── Projects with live GitHub links first ─────────────────────────────────
  {
    title: 'Real-Time Collaborative Whiteboard',
    description:
      'Multi-user drawing and brainstorming tool with WebSocket-powered real-time sync, infinite canvas, shape tools, and session sharing via unique room codes.',
    badge: 'Real-Time',
    featured: true,
    stack: ['React', 'Node.js', 'Socket.io', 'Canvas API', 'Redis'],
    metrics: ['Real-time sync', 'Infinite canvas', 'Room-based sessions'],
    github: 'https://github.com/Vokeh254/Realtime-Whiteboard2',
    live: null,
  },
  {
    title: 'Disease Simulation Platform',
    description:
      'Interactive epidemic simulation engine implementing SEIR/SIR compartmental models with real population data. Features a live parameter control dashboard and geo-visualisation of disease spread across Kenyan counties.',
    badge: 'Data Science',
    featured: true,
    stack: ['React', 'Python', 'D3.js', 'Node.js', 'PostgreSQL', 'Docker'],
    metrics: ['SEIR/SIR models', 'Real census data', 'Interactive visualisation'],
    github: 'https://github.com/Vokeh254/Kenya-Disease-Simulation-Platform',
    live: null,
  },
  {
    title: 'Healthcare AI Booking Agent',
    description:
      'A conversational NLP agent that enables patients to book, reschedule, and cancel clinic appointments via natural language chat. Integrates intent recognition, entity extraction, and dialogue management with a real clinic booking backend.',
    badge: 'AI / NLP',
    featured: true,
    stack: ['Python', 'Rasa', 'FastAPI', 'MongoDB', 'React', 'Docker', 'WebSockets'],
    metrics: ['~60% booking friction reduction', 'Multi-intent dialogue', 'REST + WebSocket API'],
    github: 'https://github.com/Vokeh254/Healthcare-AI-Booking-Agent',
    live: null,
  },
  {
    title: 'Personal Developer Portfolio',
    description:
      'This portfolio — a high-performance personal website built with React, Tailwind CSS, and Framer Motion. Features a cinematic terminal preloader, custom star cursor with sparkle effects, glassmorphic UI, continuous design gallery, and a live EmailJS contact form.',
    badge: 'Full-Stack',
    featured: true,
    stack: ['React', 'Tailwind CSS', 'Framer Motion', 'Vite', 'EmailJS'],
    metrics: ['Custom cursor & sparkle FX', 'Cinematic 3s preloader', 'EmailJS contact form'],
    github: 'https://github.com/Vokeh254/My_PortfolioV2',
    live: 'https://kelvin-njoroge.netlify.app',
  },
  {
    title: 'Nexus GPS Class Attendance',
    description:
      'Cross-platform mobile app (iOS + Android + Web) built with Expo React Native and Supabase. Students can only mark attendance when physically inside the classroom via GPS geofencing — preventing proxy sign-ins by binding every record to the authenticated student\'s JWT identity.',
    badge: 'Mobile',
    featured: true,
    stack: ['Expo', 'React Native', 'Supabase', 'PostgreSQL', 'JWT', 'GPS / Geofencing'],
    metrics: ['GPS geofence enforcement', 'Anti-proxy JWT binding', 'iOS + Android + Web'],
    github: 'https://github.com/Vokeh254/Nexus-GPS-Class-Attendance',
    live: null,
  },
  {
    title: 'MERN E-Commerce Platform',
    description:
      'Full-stack e-commerce application with JWT authentication, product management, cart, checkout flow, and an admin dashboard. Deployed in Docker containers with Nginx reverse proxy.',
    badge: 'Full-Stack',
    featured: true,
    stack: ['MongoDB', 'Express', 'React', 'Node.js', 'JWT', 'Docker', 'Nginx'],
    metrics: ['Secure auth system', 'Admin dashboard', 'Containerised deploy'],
    github: '#',
    live: null,
  },
  {
    title: 'Cybersecurity Vulnerability Scanner',
    description:
      'Network reconnaissance and vulnerability assessment tool for local lab environments. Generates structured HTML reports with CVSS severity ratings, built as part of Cisco Cybersecurity training.',
    badge: 'Security',
    featured: false,
    stack: ['Python', 'Nmap', 'SQLite', 'HTML/CSS', 'Jinja2'],
    metrics: ['CVSS scoring', 'Port scanning', 'HTML reports'],
    github: '#',
    live: null,
  },
  {
    title: 'DevOps CI/CD Pipeline Template',
    description:
      'Production-ready GitHub Actions + Docker workflow template for Node.js applications. Includes automated testing, image builds, push to Docker Hub, and deploy-to-server stages.',
    badge: 'DevOps',
    featured: false,
    stack: ['Docker', 'GitHub Actions', 'Node.js', 'Shell', 'Nginx'],
    metrics: ['Multi-stage builds', 'Auto-deploy', 'Health checks'],
    github: '#',
    live: null,
  },
];

const FILTERS = ['All', 'Mobile', 'AI / NLP', 'Full-Stack', 'Data Science', 'Security', 'DevOps', 'Real-Time'];

// First 6 are "recent" (shown by default), rest are hidden behind "View More"
const RECENT_COUNT = 6;

function ProjectCard({ project, index, paletteColor }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  const [hovered, setHovered] = useState(false);

  // Featured cards use their assigned palette color; extra cards use a subtle default
  const color    = paletteColor?.accent ?? 'var(--c1)';
  const colorRGB = paletteColor?.rgb   ?? 'var(--c1-rgb)';

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, delay: index * 0.08, ease: 'easeOut' }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="glass rounded-2xl overflow-hidden flex flex-col group cursor-default"
      style={{
        border: `1px solid ${hovered ? `rgba(${colorRGB}, 0.27)` : 'rgba(var(--fg-rgb),0.06)'}`,
        boxShadow: hovered ? `0 8px 40px rgba(${colorRGB}, 0.13)` : 'none',
        transition: 'all 0.3s ease',
      }}
    >
      {/* Accent top bar — full color for featured, muted for extras */}
      <div
        className="h-1 w-full"
        style={{
          background: paletteColor
            ? `linear-gradient(90deg, ${color}, rgba(${colorRGB}, 0.19))`
            : `linear-gradient(90deg, rgba(var(--fg-rgb),0.12), transparent)`,
        }}
      />

      <div className="p-6 flex flex-col flex-1 gap-4">
        {/* Header row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {project.featured && (
              <Star size={13} fill={color} style={{ color }} />
            )}
            <span
              className="text-xs font-mono px-2.5 py-1 rounded-full"
              style={{
                background: `rgba(${colorRGB}, 0.08)`,
                border: `1px solid rgba(${colorRGB}, 0.19)`,
                color,
              }}
            >
              {project.badge}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <motion.a
              href={project.github}
              whileHover={{ scale: 1.15, color: '#fff' }}
              className="p-1.5 rounded-lg transition-colors"
              style={{ color: 'rgba(var(--fg-rgb),0.3)' }}
              aria-label="GitHub"
            >
              <GithubIcon size={16} />
            </motion.a>
            {project.live && (
              <motion.a
                href={project.live}
                whileHover={{ scale: 1.15, color }}
                className="p-1.5 rounded-lg transition-colors"
                style={{ color: 'rgba(var(--fg-rgb),0.3)' }}
                aria-label="Live demo"
              >
                <ExternalLink size={16} />
              </motion.a>
            )}
          </div>
        </div>

        {/* Title */}
        <h3
          className="text-lg font-bold transition-colors duration-300"
          style={{ color: hovered ? color : '#fff' }}
        >
          {project.title}
        </h3>

        {/* Description */}
        <p className="text-sm text-white/50 leading-relaxed flex-1">{project.description}</p>

        {/* Metrics */}
        <ul className="space-y-1.5">
          {project.metrics.map(m => (
            <li key={m} className="flex items-center gap-2 text-xs text-white/40">
              <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: color }} />
              {m}
            </li>
          ))}
        </ul>

        {/* Tech stack pills */}
        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/5">
          {project.stack.map(tech => (
            <span
              key={tech}
              className="text-xs px-2 py-0.5 rounded font-mono"
              style={{ background: 'rgba(var(--fg-rgb),0.04)', color: 'rgba(var(--fg-rgb),0.45)' }}
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export default function Projects() {
  const [activeFilter, setActiveFilter] = useState('All');
  const [showAll, setShowAll] = useState(false);
  const headerRef = useRef(null);
  const inView = useInView(headerRef, { once: true, margin: '-80px' });

  const filtered = activeFilter === 'All'
    ? PROJECTS
    : PROJECTS.filter(p => p.badge === activeFilter);

  // When a filter is active, show everything (no "View More" clipping on filtered views)
  const isFiltered = activeFilter !== 'All';
  const visibleProjects = isFiltered || showAll ? filtered : filtered.slice(0, RECENT_COUNT);
  const hasMore = !isFiltered && filtered.length > RECENT_COUNT;

  return (
    <section id="projects" className="py-24 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          ref={headerRef}
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="text-center mb-12"
        >
          <p className="text-sm font-mono mb-3" style={{ color: 'var(--c3)' }}>
            {'// 03. PROJECTS'}
          </p>
          <h2 className="text-3xl sm:text-5xl font-black text-white mb-5">
            Featured{' '}
            <span style={{ color: 'var(--c1)' }}>Work</span>
          </h2>
          <p className="text-white/50 max-w-xl mx-auto">
            A selection of things I've built — from AI agents to full-stack platforms.
          </p>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex flex-wrap justify-center gap-2 mb-12"
        >
          {FILTERS.map(f => (
            <motion.button
              key={f}
              onClick={() => { setActiveFilter(f); setShowAll(false); }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-4 py-2 rounded-lg text-sm font-mono transition-all duration-300"
              style={{
                background: activeFilter === f ? 'rgba(var(--c1-rgb),0.12)' : 'rgba(var(--fg-rgb),0.03)',
                border: activeFilter === f ? '1px solid rgba(var(--c1-rgb),0.5)' : '1px solid rgba(var(--fg-rgb),0.08)',
                color: activeFilter === f ? 'var(--c1)' : 'rgba(var(--fg-rgb),0.5)',
              }}
            >
              {f}
            </motion.button>
          ))}
        </motion.div>

        {/* Grid */}
        <motion.div layout className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {visibleProjects.map((project, i) => {
              // Assign palette only to the first RECENT_COUNT projects in the unfiltered list
              const globalIndex = PROJECTS.indexOf(project);
              const palette = globalIndex < RECENT_COUNT ? FEATURED_PALETTE[globalIndex] : null;
              return (
                <motion.div
                  key={project.title}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                >
                  <ProjectCard project={project} index={i} paletteColor={palette} />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {/* View More / Show Less */}
        {hasMore && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex justify-center mt-12"
          >
            <motion.button
              onClick={() => setShowAll(v => !v)}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              className="flex items-center gap-2.5 px-7 py-3 rounded-xl font-mono text-sm transition-all duration-300"
              style={{
                background: 'rgba(var(--c1-rgb),0.07)',
                border: '1px solid rgba(var(--c1-rgb),0.3)',
                color: 'var(--c1)',
                boxShadow: '0 0 24px rgba(var(--c1-rgb),0.08)',
              }}
            >
              {showAll ? (
                <>
                  <ChevronUp size={16} />
                  Show Less
                </>
              ) : (
                <>
                  <ChevronDown size={16} />
                  View More ({filtered.length - RECENT_COUNT} more projects)
                </>
              )}
            </motion.button>
          </motion.div>
        )}
      </div>
    </section>
  );
}
