import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme, THEMES } from '../context/ThemeContext';

function fireTransition() {
  document.documentElement.classList.add('theme-swap');
  setTimeout(() => document.documentElement.classList.remove('theme-swap'), 500);
}

// Two-color swatch dot
function Swatch({ colors, size = 14 }) {
  return (
    <span
      aria-hidden="true"
      style={{
        display: 'inline-block',
        width: size,
        height: size,
        borderRadius: '50%',
        flexShrink: 0,
        background: `linear-gradient(135deg, ${colors[0]} 50%, ${colors[1]} 50%)`,
      }}
    />
  );
}

export default function ThemeToggle({ compact = false }) {
  const { themeId, currentTheme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSelect = (id) => {
    fireTransition();
    setTheme(id);
    setOpen(false);
  };

  return (
    <div ref={ref} className="relative">
      {/* ── Trigger ── */}
      <button
        onClick={() => setOpen(v => !v)}
        aria-label={`Theme: ${currentTheme.label}`}
        className="flex items-center gap-2 select-none transition-all duration-200"
        style={{
          padding: '6px 10px',
          borderRadius: '8px',
          background: open ? 'rgba(var(--c1-rgb), 0.1)' : 'rgba(var(--fg-rgb), 0.04)',
          border: `1px solid ${open ? 'rgba(var(--c1-rgb), 0.35)' : 'rgba(var(--fg-rgb), 0.1)'}`,
          color: 'var(--tx-muted)',
        }}
      >
        <Swatch colors={currentTheme.swatch} />
        {!compact && (
          <span
            className="hidden sm:inline text-xs font-medium tracking-wide whitespace-nowrap"
            style={{ color: 'var(--tx-muted)' }}
          >
            {currentTheme.label}
          </span>
        )}
        {/* chevron */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            width: 11,
            height: 11,
            opacity: 0.5,
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s ease',
          }}
          aria-hidden="true"
        >
          <polyline points="2 4 6 8 10 4" />
        </svg>
      </button>

      {/* ── Dropdown ── */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="theme-dropdown"
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0,  scale: 1 }}
            exit={{ opacity: 0,  y: -4, scale: 0.98 }}
            transition={{ duration: 0.14, ease: 'easeOut' }}
            className="absolute right-0 mt-1.5 z-[200]"
            style={{
              width: 168,
              borderRadius: 10,
              background: 'var(--bg)',
              border: '1px solid rgba(var(--fg-rgb), 0.1)',
              boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
              padding: '4px',
            }}
            role="listbox"
            aria-label="Choose theme"
          >
            {THEMES.map((theme) => {
              const isActive = theme.id === themeId;
              return (
                <button
                  key={theme.id}
                  onClick={() => handleSelect(theme.id)}
                  className="w-full flex items-center gap-2.5 transition-colors duration-150"
                  style={{
                    padding: '7px 10px',
                    borderRadius: 7,
                    background: isActive ? 'rgba(var(--c1-rgb), 0.1)' : 'transparent',
                    border: 'none',
                    cursor: 'none',
                    textAlign: 'left',
                  }}
                  role="option"
                  aria-selected={isActive}
                >
                  <Swatch colors={theme.swatch} size={12} />
                  <span
                    className="text-xs font-medium flex-1"
                    style={{ color: isActive ? 'var(--c1)' : 'var(--tx-muted)' }}
                  >
                    {theme.label}
                  </span>
                  {isActive && (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 12 12"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ width: 11, height: 11, color: 'var(--c1)', flexShrink: 0 }}
                      aria-hidden="true"
                    >
                      <polyline points="2 6 5 9 10 3" />
                    </svg>
                  )}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
