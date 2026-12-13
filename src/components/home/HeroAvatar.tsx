'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import type { ImageMedia } from '@/types/portfolio';

export interface HeroAvatarProps {
  avatar: ImageMedia;
}

export function HeroAvatar({ avatar }: HeroAvatarProps) {
  const [hasError, setHasError] = useState(false);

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
      <Image
        src={avatar.url}
        alt={avatar.alt || 'Ảnh đại diện tác giả'}
        fill
        priority
        sizes="(max-width: 1024px) 100vw, 420px"
        className="object-cover"
        onError={() => setHasError(true)}
      />
    </div>
  );
}
