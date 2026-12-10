import { createContext, useContext, useEffect, useState } from 'react';

export const THEMES = {
  saffron: {
    id: 'saffron',
    name: 'Saffron Ember',
    tagline: 'Obsidian & Electric Saffron',
    isLight: false,
    preview: ['#090910', '#ff6b35', '#ffb703'],
    vars: {
      '--bg-primary': '#090910',
      '--bg-secondary': '#10101b',
      '--bg-card': '#161624',
      '--bg-elevated': '#1e1e30',
      '--accent-primary': '#ff6b35',
      '--accent-secondary': '#ffb703',
      '--accent-pale': '#ffe3a3',
      '--text-primary': '#fbf8f3',
      '--text-secondary': '#d8d0c5',
      '--text-muted': '#8f8aa3',
      '--border-color': '#2a293d',
      '--glass-bg': 'rgba(22, 22, 36, 0.65)',
      '--glass-accent-bg': 'rgba(255, 107, 53, 0.12)',
      '--glass-accent-border': 'rgba(255, 107, 53, 0.32)',
      '--glow-color': 'rgba(255, 107, 53, 0.35)',
      '--btn-text': '#090910',
      '--nav-scrolled': 'rgba(9, 9, 16, 0.92)',
      '--hero-vignette': 'linear-gradient(to bottom, rgba(9,9,16,0.45) 0%, rgba(9,9,16,0.72) 55%, #090910 100%)',
    },
  },
  emerald: {
    id: 'emerald',
    name: 'Emerald Royal',
    tagline: 'Midnight Jade & Champagne',
    isLight: false,
    preview: ['#05120e', '#10b981', '#f5c451'],
    vars: {
      '--bg-primary': '#05120e',
      '--bg-secondary': '#091b15',
      '--bg-card': '#0f241d',
      '--bg-elevated': '#153128',
      '--accent-primary': '#10b981',
      '--accent-secondary': '#f5c451',
      '--accent-pale': '#b6f7df',
      '--text-primary': '#f2faf6',
      '--text-secondary': '#cbe3d8',
      '--text-muted': '#7ea396',
      '--border-color': '#1e3c31',
      '--glass-bg': 'rgba(15, 36, 29, 0.68)',
      '--glass-accent-bg': 'rgba(16, 185, 129, 0.13)',
      '--glass-accent-border': 'rgba(16, 185, 129, 0.35)',
      '--glow-color': 'rgba(16, 185, 129, 0.35)',
      '--btn-text': '#04110c',
      '--nav-scrolled': 'rgba(5, 18, 14, 0.92)',
      '--hero-vignette': 'linear-gradient(to bottom, rgba(5,18,14,0.45) 0%, rgba(5,18,14,0.72) 55%, #05120e 100%)',
    },
  },
  crimson: {
    id: 'crimson',
    name: 'Crimson Velvet',
    tagline: 'Noir Burgundy & Ruby Rose',
    isLight: false,
    preview: ['#11060b', '#fb3769', '#ff9f68'],
    vars: {
      '--bg-primary': '#11060b',
      '--bg-secondary': '#190a11',
      '--bg-card': '#220f18',
      '--bg-elevated': '#2d1420',
      '--accent-primary': '#fb3769',
      '--accent-secondary': '#ff9f68',
      '--accent-pale': '#ffd3df',
      '--text-primary': '#fdf4f6',
      '--text-secondary': '#e5cad3',
      '--text-muted': '#a17c89',
      '--border-color': '#3b1c2a',
      '--glass-bg': 'rgba(34, 15, 24, 0.68)',
      '--glass-accent-bg': 'rgba(251, 55, 105, 0.13)',
      '--glass-accent-border': 'rgba(251, 55, 105, 0.35)',
      '--glow-color': 'rgba(251, 55, 105, 0.35)',
      '--btn-text': '#fff8fa',
      '--nav-scrolled': 'rgba(17, 6, 11, 0.92)',
      '--hero-vignette': 'linear-gradient(to bottom, rgba(17,6,11,0.45) 0%, rgba(17,6,11,0.72) 55%, #11060b 100%)',
    },
  },
  ivory: {
    id: 'ivory',
    name: 'Ivory Daylight',
    tagline: 'Warm Alabaster & Terracotta',
    isLight: true,
    preview: ['#faf6ef', '#d94e28', '#c27803'],
    vars: {
      '--bg-primary': '#faf6ef',
      '--bg-secondary': '#f2ebe0',
      '--bg-card': '#ffffff',
      '--bg-elevated': '#f5eee4',
      '--accent-primary': '#d94e28',
      '--accent-secondary': '#c27803',
      '--accent-pale': '#6e2812',
      '--text-primary': '#1c140d',
      '--text-secondary': '#46372a',
      '--text-muted': '#786756',
      '--border-color': '#e2d7c5',
      '--glass-bg': 'rgba(255, 255, 255, 0.82)',
      '--glass-accent-bg': 'rgba(217, 78, 40, 0.1)',
      '--glass-accent-border': 'rgba(217, 78, 40, 0.3)',
      '--glow-color': 'rgba(217, 78, 40, 0.22)',
      '--btn-text': '#ffffff',
      '--nav-scrolled': 'rgba(250, 246, 239, 0.94)',
      '--hero-vignette': 'linear-gradient(to bottom, rgba(250,246,239,0.25) 0%, rgba(250,246,239,0.75) 60%, #faf6ef 100%)',
    },
  },
};

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [themeId, setThemeId] = useState(() => {
    try {
      const saved = localStorage.getItem('savoria_theme');
      return saved && THEMES[saved] ? saved : 'saffron';
    } catch {
      return 'saffron';
    }
  });

  const activeTheme = THEMES[themeId] || THEMES.saffron;

  useEffect(() => {
    const root = document.documentElement;
    Object.entries(activeTheme.vars).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
    root.dataset.theme = activeTheme.id;
    root.classList.toggle('theme-light', Boolean(activeTheme.isLight));
    localStorage.setItem('savoria_theme', activeTheme.id);
  }, [activeTheme]);

  return (
    <ThemeContext.Provider
      value={{
        themeId,
        theme: activeTheme,
        themes: Object.values(THEMES),
        setTheme: setThemeId,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};
