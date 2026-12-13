'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';

export interface NavItem {
  label: string;
  href: string;
  index: string;
}

export interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
  navItems: NavItem[];
  githubUrl: string;
}

export function MobileDrawer({
  open,
  onClose,
  navItems,
  githubUrl,
}: MobileDrawerProps) {
  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Trình đơn điều hướng"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 bg-[var(--bg-canvas)] p-4 flex flex-col justify-between md:hidden"
        >
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
              <span className="font-mono text-[13px] font-medium tracking-[0.02em] text-[var(--text-primary)]">
                ĐIỀU HƯỚNG
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng trình đơn"
                className="min-w-[44px] min-h-[44px] rounded-[8px] bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] inline-flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer active:scale-[0.96] transition-transform"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <nav className="flex flex-col gap-2.5">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className="min-h-[48px] px-4 py-3 rounded-[8px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] flex items-center justify-between text-[15px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] hover:border-[var(--border-strong)] transition-colors"
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-[12px] text-[var(--accent-primary)]">
                    {item.index}
                  </span>
                </Link>
              ))}
            </nav>
          </div>

          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] px-5 py-3 rounded-[8px] bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] font-semibold text-[15px] flex items-center justify-center gap-2 hover:bg-[var(--accent-primary-hover)] transition-colors"
          >
            <span>Hồ sơ GitHub</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
