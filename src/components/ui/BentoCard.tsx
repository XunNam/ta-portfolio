import React from 'react';

export interface BentoCardProps {
  id?: string;
  headerLeft?: string;
  headerRight?: string;
  accentDotColor?: 'primary' | 'secondary' | 'neutral';
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}

const DOT_COLOR_CLASS = {
  primary: 'bg-[var(--accent-primary)]',
  secondary: 'bg-[var(--accent-secondary)]',
  neutral: 'bg-[var(--text-secondary)]',
};

export function BentoCard({
  id,
  headerLeft,
  headerRight,
  accentDotColor = 'neutral',
  children,
  className = '',
  bodyClassName = '',
}: BentoCardProps) {
  return (
    <section
      id={id}
      data-bento-card="true"
      className={`bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[12px] overflow-hidden flex flex-col transition-colors duration-150 ${className}`.trim()}
    >
      {headerLeft && (
        <div className="bg-[var(--bg-surface-elevated)] border-b border-[var(--border-hairline)] px-4 py-2.5 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 font-mono text-[12px] font-medium tracking-[0.02em] text-[var(--text-secondary)]">
            <span
              aria-hidden="true"
              className={`w-2 h-2 rounded-full shrink-0 ${DOT_COLOR_CLASS[accentDotColor]}`}
            />
            <span>{headerLeft}</span>
          </span>
          {headerRight && (
            <span className="font-mono text-[11px] font-medium tracking-[0.04em] text-[var(--text-muted)] shrink-0">
              {headerRight}
            </span>
          )}
        </div>
      )}
      <div
        data-bento-card-body="true"
        className={`p-4 md:p-6 flex-1 flex flex-col ${bodyClassName}`.trim()}
      >
        {children}
      </div>
    </section>
  );
}
