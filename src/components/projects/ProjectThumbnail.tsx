'use client';

import React, { useState } from 'react';
import type { ImageMedia } from '@/types/portfolio';

export interface ProjectThumbnailProps {
  image?: ImageMedia | null;
  title: string;
  year?: string;
  aspectRatio?: '16/10' | '16/9';
  priority?: boolean;
  hoverZoom?: boolean;
  sizes?: string;
}

export function ProjectThumbnail({
  image,
  title,
  year,
  aspectRatio = '16/10',
  priority = false,
  hoverZoom = false,
  sizes = '(max-width: 768px) 100vw, 580px',
}: ProjectThumbnailProps) {
  const [hasError, setHasError] = useState(false);
  const [useOriginal, setUseOriginal] = useState(false);
  const aspectClass = aspectRatio === '16/9' ? 'aspect-[16/9]' : 'aspect-[16/10]';

  if (!image?.url || hasError) {
    return (
      <div
        className={`relative w-full ${aspectClass} rounded-[8px] overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-subtle)] flex flex-col justify-between p-4 md:p-6`}
      >
        <svg
          aria-hidden="true"
          className="absolute inset-0 w-full h-full text-[var(--border-hairline)] opacity-75"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern
              id="swiss-grid-pattern"
              width="32"
              height="32"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 32 0 L 0 0 0 32"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#swiss-grid-pattern)" />
        </svg>

        <div className="relative z-10 flex items-center justify-between gap-2">
          <span className="px-2 py-1 rounded-[4px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] font-mono text-[10px] font-medium uppercase tracking-[0.04em] text-[var(--text-muted)]">
            SWISS EDITORIAL · PREVIEW
          </span>
          {year && (
            <span className="font-mono text-[11px] font-medium text-[var(--text-secondary)]">
              {year}
            </span>
          )}
        </div>

        <div className="relative z-10 flex items-end justify-between gap-4">
          <p className="font-display font-semibold text-[16px] md:text-[18px] leading-snug text-[var(--text-primary)] line-clamp-2 max-w-[36ch]">
            {title}
          </p>
          <span
            aria-hidden="true"
            className="w-3 h-3 rounded-full bg-[var(--accent-primary)] shrink-0"
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full ${aspectClass} rounded-[8px] overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-subtle)]`}
    >
      <img
        src={image.url}
        alt={image.alt || title}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        sizes={sizes}
        decoding="async"
        srcSet={useOriginal ? undefined : image.variants?.map(({ url, width }) => url + " " + width + "w").join(", ") || undefined}
        onError={() => {
          if (!useOriginal && image.variants?.length) setUseOriginal(true);
          else setHasError(true);
        }}
        className={`absolute inset-0 h-full w-full object-cover ${
          hoverZoom
            ? 'transition-transform duration-300 ease-out group-hover:scale-[1.02]'
            : ''
        }`.trim()}
      />
    </div>
  );
}
