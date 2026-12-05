import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Terminal, Activity } from 'lucide-react';
import { ThemeToggle } from './ui/ThemeToggle';
import { API_BASE_URL } from '../config/api';

type ApiHealth = 'checking' | 'online' | 'offline';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [apiHealth, setApiHealth] = useState<ApiHealth>('checking');

  useEffect(() => {
    let mounted = true;
    const checkHealth = async () => {
      try {
        await axios.get(`${API_BASE_URL}/`, { timeout: 3000 });
        if (mounted) setApiHealth('online');
      } catch {
        if (mounted) setApiHealth('offline');
      }
    };
    checkHealth();
    const timer = window.setInterval(checkHealth, 30000);
    return () => {
      mounted = false;
      window.clearInterval(timer);
    };
  }, []);

  const healthStyles: Record<ApiHealth, { dot: string; label: string; bg: string }> = {
    checking: {
      dot: 'bg-nb-yellow',
      label: 'API: CHECKING',
      bg: 'bg-nb-surface-muted text-nb-text',
    },
    online: {
      dot: 'bg-nb-ink',
      label: 'API: ONLINE',
      bg: 'bg-nb-mint text-nb-ink',
    },
    offline: {
      dot: 'bg-nb-ink',
      label: 'API: OFFLINE',
      bg: 'bg-nb-coral text-nb-ink',
    },
  };

  const currentHealth = healthStyles[apiHealth];

  return (
    <div className="min-h-screen flex flex-col bg-nb-bg text-nb-text font-sans">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 bg-nb-yellow text-nb-ink px-4 py-2 nb-border font-mono text-xs font-bold uppercase"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 bg-nb-surface border-b-[3px] border-nb-border">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-20 flex items-center justify-between gap-4">
            {/* Brand Lockup */}
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex items-center bg-nb-yellow text-nb-ink nb-border nb-shadow-sm px-3 py-1.5 gap-2">
                <Terminal className="w-5 h-5 shrink-0" strokeWidth={2.75} aria-hidden="true" />
                <span className="font-display font-bold text-lg sm:text-xl tracking-tight whitespace-nowrap">
                  RAW_COMPILER.AI
                </span>
              </div>
              <span className="hidden md:inline-flex items-center px-2.5 py-1 bg-nb-surface-muted text-nb-text nb-border-2 font-mono text-xs font-bold uppercase tracking-wider">
                PY // STATIC + LLM
              </span>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-3 shrink-0">
              <div
                className={[
                  'hidden sm:inline-flex items-center gap-2 h-11 px-3 nb-border font-mono text-xs font-bold uppercase tracking-wider',
                  currentHealth.bg,
                ].join(' ')}
                title={`Backend endpoint: ${API_BASE_URL}`}
              >
                <Activity className="w-3.5 h-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                <span>{currentHealth.label}</span>
              </div>

              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      <main
        id="main-content"
        className="flex-1 w-full max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12"
      >
        {children}
      </main>

      <footer className="border-t-[3px] border-nb-border bg-nb-surface mt-auto">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-nb-text-muted">
            PIPELINE: FLAKE8 + MYPY + GEMINI ITERATIVE PATCHER
          </p>
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-nb-text">
            SANDBOXED EXECUTION // ROLLBACK SAFE
          </p>
        </div>
      </footer>
    </div>
  );
};
