'use client';

import React, { useState } from 'react';
import type { ImageMedia } from '@/types/portfolio';

export interface HeroAvatarProps {
  avatar: ImageMedia;
}

export function HeroAvatar({ avatar }: HeroAvatarProps) {
  const [hasError, setHasError] = useState(false);
  const [useOriginal, setUseOriginal] = useState(false);

  if (hasError || !avatar?.url) {
    return (
      <div className="w-full aspect-[4/3] rounded-[12px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] flex flex-col items-center justify-center p-4 text-center">
        <span className="font-mono text-[22px] font-bold tracking-[0.04em] text-[var(--text-primary)]">
          T.A
        </span>
        <span className="mt-1 font-mono text-[11px] text-[var(--text-muted)]">
          {avatar?.alt || 'Ảnh đại diện tác giả'}
        </span>
      </div>
    );
  }

  return (
    <div className="relative w-full aspect-[4/3] rounded-[12px] overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
      <img
        src={avatar.url}
        alt={avatar.alt || 'Ảnh đại diện tác giả'}
        fetchPriority="high"
        sizes="(max-width: 1024px) 100vw, 420px"
        decoding="async"
        srcSet={useOriginal ? undefined : avatar.variants?.map(({ url, width }) => url + " " + width + "w").join(", ") || undefined}
        className="absolute inset-0 h-full w-full object-cover"
        onError={() => {
          if (!useOriginal && avatar.variants?.length) setUseOriginal(true);
          else setHasError(true);
        }}
      />
    </div>
  );
}
