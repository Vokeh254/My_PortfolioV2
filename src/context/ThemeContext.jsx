import { createContext, useContext, useState, useEffect, useCallback } from 'react';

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

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [themeId, setThemeId] = useState(() => {
    return localStorage.getItem('kv-theme') || 'cyber';
  });

  // Apply data-theme attribute to document root on every change
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', themeId);
    localStorage.setItem('kv-theme', themeId);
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

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}
