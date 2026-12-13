'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';

export const THEME_STORAGE_KEY = 'portfolio-theme';

export function ThemeToggle({ className = '' }: { className?: string }) {
  const [mounted, setMounted] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    setMounted(true);
    const isDark = document.documentElement.classList.contains('dark');
    setTheme(isDark ? 'dark' : 'light');
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
  };

  const label = theme === 'dark' ? 'Chế độ sáng' : 'Chế độ tối';
  const ariaLabel =
    theme === 'dark' ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối';

  return (
    <motion.button
      type="button"
      onClick={toggleTheme}
      whileTap={{ scale: 0.96 }}
      aria-label={ariaLabel}
      title={ariaLabel}
      className={`inline-flex items-center justify-center gap-2 min-h-[44px] min-w-[44px] px-3 py-2 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-primary)] font-mono text-[12px] font-medium tracking-[0.02em] transition-colors duration-150 hover:bg-[var(--bg-subtle)] hover:border-[var(--border-strong)] cursor-pointer ${className}`.trim()}
    >
      {mounted ? (
        theme === 'dark' ? (
          <Sun className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
        ) : (
          <Moon className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
        )
      ) : (
        <span className="w-4 h-4 rounded-full bg-[var(--accent-primary)]" aria-hidden="true" />
      )}
      <span className="hidden sm:inline uppercase">
        {mounted ? label : 'Giao diện'}
      </span>
    </motion.button>
  );
}
