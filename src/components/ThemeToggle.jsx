import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme, THEMES } from '../context/ThemeContext';

/** Applies the .theme-swap class during the CSS transition window */
function fireTransition() {
  document.documentElement.classList.add('theme-swap');
  setTimeout(() => document.documentElement.classList.remove('theme-swap'), 500);
}

export default function ThemeToggle({ compact = false }) {
  const { themeId, currentTheme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close on outside click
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
      {/* Trigger button */}
      <motion.button
        onClick={() => setOpen(v => !v)}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.93 }}
        aria-label={`Switch theme – current: ${currentTheme.label}`}
        className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-300 select-none"
        style={{
          background: 'rgba(var(--c1-rgb), 0.1)',
          border: '1px solid rgba(var(--c1-rgb), 0.4)',
          color: 'var(--c1)',
          boxShadow: open ? '0 0 18px rgba(var(--c1-rgb), 0.3)' : 'none',
        }}
      >
        <span className="text-base leading-none" aria-hidden="true">
          {currentTheme.icon}
        </span>
        {!compact && (
          <span className="hidden sm:inline whitespace-nowrap">{currentTheme.label}</span>
        )}
        <motion.svg
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.25 }}
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="w-3.5 h-3.5 opacity-70"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z"
            clipRule="evenodd"
          />
        </motion.svg>
      </motion.button>

      {/* Dropdown panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="theme-dropdown"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="absolute right-0 mt-2 w-52 rounded-2xl overflow-hidden z-[200]"
            style={{
              background: 'var(--bg)',
              border: '1px solid rgba(var(--c1-rgb), 0.2)',
              boxShadow: '0 20px 60px rgba(0,0,0,0.6), 0 0 30px rgba(var(--c1-rgb), 0.1)',
            }}
            role="listbox"
            aria-label="Theme options"
          >
            <div className="p-1.5">
              {THEMES.map((theme) => {
                const isActive = theme.id === themeId;
                return (
                  <motion.button
                    key={theme.id}
                    onClick={() => handleSelect(theme.id)}
                    whileHover={{ x: 3 }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200"
                    style={{
                      background: isActive ? 'rgba(var(--c1-rgb), 0.12)' : 'transparent',
                      color: isActive ? 'var(--c1)' : 'var(--tx-muted)',
                      border: isActive ? '1px solid rgba(var(--c1-rgb), 0.25)' : '1px solid transparent',
                    }}
                    role="option"
                    aria-selected={isActive}
                  >
                    <span className="text-lg leading-none flex-shrink-0" aria-hidden="true">
                      {theme.icon}
                    </span>
                    <div className="flex flex-col items-start text-left">
                      <span className="font-semibold leading-tight">{theme.label}</span>
                      <span
                        className="text-xs leading-tight mt-0.5 opacity-60"
                        style={{ color: 'inherit' }}
                      >
                        {theme.description}
                      </span>
                    </div>
                    {isActive && (
                      <motion.div
                        layoutId="theme-check"
                        className="ml-auto w-2 h-2 rounded-full flex-shrink-0"
                        style={{ background: 'var(--c1)', boxShadow: '0 0 6px var(--c1)' }}
                      />
                    )}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
