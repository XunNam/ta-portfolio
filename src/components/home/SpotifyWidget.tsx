'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, Music2 } from 'lucide-react';
import { BentoCard } from '@/components/ui/BentoCard';

export interface SpotifyWidgetProps {
  badgeId?: string;
}

type WidgetStatus = 'loading' | 'loaded' | 'error';

export function SpotifyWidget({ badgeId }: SpotifyWidgetProps) {
  const cleanId = badgeId?.trim() ?? '';
  const [status, setStatus] = useState<WidgetStatus>('loading');
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setStatus('loading');
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setStatus('loaded');
    }
  }, [cleanId]);

  if (!cleanId) return null;

  const badgeSvgUrl = `https://spotifystats.com/badge/${encodeURIComponent(cleanId)}.svg`;
  const badgeOpenUrl = `https://spotifystats.com/badge/${encodeURIComponent(cleanId)}/open`;

  return (
    <BentoCard
      headerLeft="ÂM NHẠC · SPOTIFY STATS"
      headerRight="LIVE"
      accentDotColor="secondary"
      className="w-full hover:border-[var(--border-strong)]"
      bodyClassName="justify-between gap-4"
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display font-semibold text-[18px] md:text-[20px] leading-[1.3] text-[var(--text-primary)]">
            Giai điệu khi viết code
          </h3>
          <Music2 className="w-4 h-4 text-[var(--accent-secondary)] shrink-0" aria-hidden="true" />
        </div>

        {status === 'error' ? (
          <div className="w-full max-w-[480px] mx-auto rounded-[10px] border border-[var(--status-error)]/40 bg-[var(--bg-surface-elevated)] p-4 space-y-2">
            <p className="text-[14px] leading-relaxed text-[var(--status-error)] font-medium">
              Không thể tải thẻ Spotify Stats vào lúc này.
            </p>
            <a
              href={badgeOpenUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-[12px] font-medium text-[var(--text-primary)] underline underline-offset-4 hover:text-[var(--accent-primary)]"
            >
              <span>Mở trực tiếp trên spotifystats.com</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        ) : (
          <a
            href={badgeOpenUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Xem thống kê Spotify trên spotifystats.com (mở tab mới)"
            className={`group block relative w-full max-w-[480px] mx-auto ${
              status === 'loading' ? 'aspect-[480/104]' : ''
            }`.trim()}
          >
            {status === 'loading' && (
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-[12px] bg-[var(--bg-subtle)] animate-pulse"
              />
            )}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={imgRef}
              loading="lazy"
              decoding="async"
              width={480}
              height={104}
              src={badgeSvgUrl}
              alt="Thẻ trạng thái nghe nhạc Spotify cá nhân"
              onLoad={() => setStatus('loaded')}
              onError={() => setStatus('error')}
              className={`block w-full h-auto drop-shadow-sm transition-all duration-200 group-hover:-translate-y-0.5 ${
                status === 'loaded' ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </a>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-hairline)]">
        <span className="font-mono text-[11px] text-[var(--text-muted)]">
          Hiển thị trực tiếp qua spotifystats.com
        </span>
        <a
          href={badgeOpenUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-mono text-[12px] font-medium text-[var(--accent-secondary)] hover:underline"
        >
          <span>Mở Spotify</span>
          <ExternalLink className="w-3 h-3" aria-hidden="true" />
        </a>
      </div>
    </BentoCard>
  );
}
