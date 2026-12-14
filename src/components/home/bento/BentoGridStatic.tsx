'use client';

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  BENTO_GRID_GAP,
  BENTO_GRID_ROW_UNIT,
  filterActiveLayoutItems,
} from '@/lib/bento-layout';
import type { BentoCardId, BentoLayoutConfig, BentoLayoutItem } from '@/types/portfolio';

export interface BentoGridStaticProps {
  layoutConfig: BentoLayoutConfig;
  cards: Partial<Record<BentoCardId, React.ReactNode>>;
}

const DESKTOP_COL_START_CLASS: Record<number, string> = {
  0: 'lg:col-start-1',
  1: 'lg:col-start-2',
  2: 'lg:col-start-3',
  3: 'lg:col-start-4',
  4: 'lg:col-start-5',
  5: 'lg:col-start-6',
  6: 'lg:col-start-7',
  7: 'lg:col-start-8',
  8: 'lg:col-start-9',
  9: 'lg:col-start-10',
  10: 'lg:col-start-11',
  11: 'lg:col-start-12',
};

const DESKTOP_COL_SPAN_CLASS: Record<number, string> = {
  1: 'lg:col-span-1',
  2: 'lg:col-span-2',
  3: 'lg:col-span-3',
  4: 'lg:col-span-4',
  5: 'lg:col-span-5',
  6: 'lg:col-span-6',
  7: 'lg:col-span-7',
  8: 'lg:col-span-8',
  9: 'lg:col-span-9',
  10: 'lg:col-span-10',
  11: 'lg:col-span-11',
  12: 'lg:col-span-12',
};

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export function BentoGridStatic({ layoutConfig, cards }: BentoGridStaticProps) {
  const [isDesktop, setIsDesktop] = useState(false);
  const [rowSpans, setRowSpans] = useState<Partial<Record<BentoCardId, number>>>({});
  const contentRefs = useRef<Partial<Record<BentoCardId, HTMLDivElement | null>>>({});

  const availableCardIds = useMemo(() => {
    const ids = new Set<BentoCardId>();
    for (const key of Object.keys(cards) as BentoCardId[]) {
      if (cards[key]) ids.add(key);
    }
    return ids;
  }, [cards]);

  const desktopItems = useMemo<BentoLayoutItem[]>(() => {
    const active = filterActiveLayoutItems(layoutConfig.layouts.lg, availableCardIds);
    const hasProfile = active.some((item) => item.i === 'profile');

    // Khi chưa có thẻ Hồ sơ/Avatar, mở rộng thẻ Quy trình AI thành 12 cột để không bị trống bên trái
    if (!hasProfile) {
      return active.map((item) =>
        item.i === 'ai-workflow' ? { ...item, x: 0, w: 12 } : item,
      );
    }
    return active;
  }, [layoutConfig.layouts.lg, availableCardIds]);

  const mobileItems = useMemo<BentoLayoutItem[]>(() => {
    return filterActiveLayoutItems(layoutConfig.layouts.sm, availableCardIds);
  }, [layoutConfig.layouts.sm, availableCardIds]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(min-width: 1024px)');
    const syncViewport = () => setIsDesktop(mediaQuery.matches);
    syncViewport();

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', syncViewport);
      return () => mediaQuery.removeEventListener('change', syncViewport);
    }
    mediaQuery.addListener(syncViewport);
    return () => mediaQuery.removeListener(syncViewport);
  }, []);

  useIsomorphicLayoutEffect(() => {
    if (!isDesktop || !layoutConfig.autoHeight) {
      return;
    }

    const measureAll = () => {
      const nextSpans: Partial<Record<BentoCardId, number>> = {};
      for (const item of desktopItems) {
        const el = contentRefs.current[item.i];
        if (!el) continue;
        const height = Math.ceil(el.getBoundingClientRect().height);
        if (height > 0) {
          nextSpans[item.i] = Math.max(
            1,
            Math.ceil((height + BENTO_GRID_GAP) / BENTO_GRID_ROW_UNIT),
          );
        }
      }

      setRowSpans((prev) => {
        const prevKeys = Object.keys(prev) as BentoCardId[];
        const nextKeys = Object.keys(nextSpans) as BentoCardId[];
        if (
          prevKeys.length === nextKeys.length &&
          nextKeys.every((key) => prev[key] === nextSpans[key])
        ) {
          return prev;
        }
        return nextSpans;
      });
    };

    measureAll();

    if (typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(() => {
      measureAll();
    });

    for (const item of desktopItems) {
      const el = contentRefs.current[item.i];
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [isDesktop, layoutConfig.autoHeight, desktopItems]);

  const allDesktopMeasured =
    isDesktop &&
    layoutConfig.autoHeight &&
    desktopItems.length > 0 &&
    desktopItems.every((item) => typeof rowSpans[item.i] === 'number');

  // Mobile & Tablet (< 1024px): hiển thị 1 cột dọc theo thứ tự `layouts.sm`
  if (!isDesktop) {
    // Lưu ý: Trên SSR lần đầu (isDesktop = false), vẫn gắn class lg:grid-cols-12 để Desktop không bị flash 1 cột
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {mobileItems.map((mobileItem) => {
          const desktopMatch =
            desktopItems.find((item) => item.i === mobileItem.i) ?? mobileItem;
          const colStartClass =
            DESKTOP_COL_START_CLASS[desktopMatch.x] ?? 'lg:col-start-1';
          const colSpanClass =
            DESKTOP_COL_SPAN_CLASS[desktopMatch.w] ?? 'lg:col-span-12';
          const content = cards[mobileItem.i];
          if (!content) return null;

          return (
            <div key={mobileItem.i} className={`${colStartClass} ${colSpanClass}`}>
              {content}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className={
        allDesktopMeasured
          ? `grid grid-cols-12 gap-x-4 gap-y-0 auto-rows-[8px] items-start ${
              layoutConfig.compactMode === 'vertical' ? 'grid-flow-dense' : ''
            }`.trim()
          : `grid grid-cols-12 gap-4 items-start ${
              layoutConfig.compactMode === 'vertical' ? 'grid-flow-dense' : ''
            }`.trim()
      }
    >
      {desktopItems.map((item) => {
        const content = cards[item.i];
        if (!content) return null;

        const span = rowSpans[item.i];
        const wrapperStyle: React.CSSProperties = allDesktopMeasured
          ? {
              gridColumn: `${item.x + 1} / span ${item.w}`,
              gridRowEnd: `span ${span}`,
            }
          : {
              gridColumn: `${item.x + 1} / span ${item.w}`,
            };

        return (
          <div
            key={item.i}
            style={wrapperStyle}
            className={allDesktopMeasured ? 'pb-4' : undefined}
          >
            <div
              ref={(node) => {
                contentRefs.current[item.i] = node;
              }}
            >
              {content}
            </div>
          </div>
        );
      })}
    </div>
  );
}
