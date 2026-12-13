import React from 'react';

export type TagVariant = 'neutral' | 'accent-ai' | 'status-dot' | 'status-offline';

export interface TagProps {
  variant?: TagVariant;
  children: React.ReactNode;
  className?: string;
}

const VARIANT_CLASSES: Record<TagVariant, string> = {
  neutral:
    'px-2.5 py-1 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[var(--text-primary)]',
  'accent-ai':
    'px-2.5 py-1 rounded-[6px] bg-[var(--accent-secondary-soft)] border border-[var(--border-hairline)] text-[var(--accent-secondary)]',
  'status-dot':
    'px-3 py-1.5 rounded-full bg-[var(--accent-secondary-soft)] border border-[var(--border-hairline)] text-[var(--accent-secondary)]',
  'status-offline':
    'px-3 py-1.5 rounded-full bg-[var(--status-error-soft)] border border-[var(--status-error)]/30 text-[var(--status-error)]',
};

export function Tag({ variant = 'neutral', children, className = '' }: TagProps) {
  return (
    <span
      className={`inline-flex items-center gap-2 font-mono text-[12px] font-medium tracking-[0.02em] leading-none ${VARIANT_CLASSES[variant]} ${className}`.trim()}
    >
      {variant === 'status-dot' && (
        <span
          aria-hidden="true"
          className="w-2 h-2 rounded-full bg-[var(--accent-secondary)] shrink-0"
        />
      )}
      {variant === 'status-offline' && (
        <span
          aria-hidden="true"
          className="w-2 h-2 rounded-full border-[1.5px] border-[var(--status-error)] bg-transparent shrink-0"
        />
      )}
      <span>{children}</span>
    </span>
  );
}
