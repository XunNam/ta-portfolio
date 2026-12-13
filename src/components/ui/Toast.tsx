'use client';

import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

export interface ToastProps {
  visible: boolean;
  message: string;
  status?: 'success' | 'error';
  onClose: () => void;
}

export function Toast({
  visible,
  message,
  status = 'success',
  onClose,
}: ToastProps) {
  const isSuccess = status === 'success';

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.98 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className={`fixed right-4 bottom-4 md:right-6 md:bottom-6 z-50 max-w-[calc(100vw-2rem)] flex items-center gap-3 px-4 py-3 rounded-[10px] bg-[var(--bg-surface-elevated)] border tactile-shadow ${
            isSuccess
              ? 'border-[var(--accent-secondary)] text-[var(--text-primary)]'
              : 'border-[var(--status-error)] text-[var(--status-error)]'
          }`}
        >
          <span
            aria-hidden="true"
            className={`w-2 h-2 rounded-full shrink-0 ${
              isSuccess ? 'bg-[var(--accent-secondary)]' : 'bg-[var(--status-error)]'
            }`}
          />
          <span className="font-mono text-[13px] leading-snug">{message}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng thông báo"
            className="ml-1 p-1 rounded-[6px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
