import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/useTheme';

export const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="inline-flex items-center gap-2 h-11 px-3.5 bg-nb-surface text-nb-text nb-border nb-shadow-sm nb-interactive cursor-pointer font-mono text-xs font-bold uppercase tracking-wider"
    >
      {isDark ? (
        <>
          <Sun className="w-4 h-4 text-nb-yellow" strokeWidth={2.5} aria-hidden="true" />
          <span className="hidden sm:inline">LIGHT</span>
        </>
      ) : (
        <>
          <Moon className="w-4 h-4 text-nb-text" strokeWidth={2.5} aria-hidden="true" />
          <span className="hidden sm:inline">DARK</span>
        </>
      )}
    </button>
  );
};
