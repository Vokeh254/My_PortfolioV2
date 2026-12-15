import { createContext, useContext, useState, useEffect, useCallback } from 'react';

/* eslint-disable react-refresh/only-export-components */

// ── Theme definitions ─────────────────────────────────────────────────────────
export const THEMES = [
  {
    id: 'cyber',
    label: 'Cyber Dark',
    icon: '🌌',
    description: 'Deep space neon',
  },
  {
    id: 'neon',
    label: 'Neon Mode',
    icon: '⚡',
    description: 'High-voltage glow',
  },
  {
    id: 'daylight',
    label: 'Daylight',
    icon: '☀️',
    description: 'Clean & bright',
  },
  {
    id: 'matrix',
    label: 'Matrix',
    icon: '🟩',
    description: 'Green pill vibes',
  },
  {
    id: 'sunset',
    label: 'Sunset',
    icon: '🌅',
    description: 'Warm amber dusk',
  },
];

const THEME_BG_HEX = {
  cyber:    '#050816',
  neon:     '#0d0221',
  daylight: '#eef2f7',
  matrix:   '#010c07',
  sunset:   '#1c0b12',
};

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [themeId, setThemeId] = useState(() => {
    return localStorage.getItem('kv-theme') || 'cyber';
  });

  // Apply data-theme attribute to document root on every change
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', themeId);
    localStorage.setItem('kv-theme', themeId);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', THEME_BG_HEX[themeId] ?? '#050816');
  }, [themeId]);

  const cycleTheme = useCallback(() => {
    setThemeId(current => {
      const idx = THEMES.findIndex(t => t.id === current);
      return THEMES[(idx + 1) % THEMES.length].id;
    });
  }, []);

  const setTheme = useCallback((id) => setThemeId(id), []);

  const currentTheme = THEMES.find(t => t.id === themeId) ?? THEMES[0];

  return (
    <ThemeContext.Provider value={{ themeId, currentTheme, cycleTheme, setTheme, themes: THEMES }}>
      {children}
    </ThemeContext.Provider>
  );
}

// Hook for consuming the theme
export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}
