'use client';

import React, { useEffect, useState } from 'react';
import { ExternalLink, Music2 } from 'lucide-react';
import { BentoCard } from '@/components/ui/BentoCard';

export interface SpotifyWidgetProps {
  badgeId?: string;
}

type WidgetStatus = 'loading' | 'loaded' | 'error';

export function SpotifyWidget({ badgeId }: SpotifyWidgetProps) {
  const cleanId = badgeId?.trim() ?? '';
  const [status, setStatus] = useState<WidgetStatus>('loading');
  // Dấu thời gian được tạo mỗi lần widget mount (tức mỗi lần reload trang).
  // spotifystats.com trả `Cache-Control: max-age=14400` nên trình duyệt giữ bản SVG cũ
  // tới 4 giờ; thêm query `?t=` làm URL luôn mới để ép tải lại bản nhạc đang phát
  // mà không cần Ctrl + F5. Chỉ tạo ở client để tránh lệch hydration.
  const [cacheKey, setCacheKey] = useState<number | null>(null);

  useEffect(() => {
    setStatus('loading');
    setCacheKey(Date.now());
  }, [cleanId]);

  if (!cleanId) return null;

  const badgeSvgUrl =
    cacheKey === null
      ? ''
      : `https://spotifystats.com/badge/${encodeURIComponent(cleanId)}.svg?t=${cacheKey}`;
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
            {badgeSvgUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={badgeSvgUrl}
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
            )}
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
