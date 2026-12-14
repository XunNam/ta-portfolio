'use client';

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { CardReveal } from '@/components/ui/MotionPrimitives';
import {
  BENTO_GRID_GAP,
  BENTO_GRID_ROW_UNIT,
  filterActiveLayoutItems,
  resolveGridPositions,
} from '@/lib/bento-layout';
import type {
  BentoBreakpoint,
  BentoCardId,
  BentoLayoutConfig,
  BentoLayoutItem,
} from '@/types/portfolio';

export interface BentoGridStaticProps {
  layoutConfig: BentoLayoutConfig;
  cards: Partial<Record<BentoCardId, React.ReactNode>>;
}

const TABLET_COL_START_CLASS: Record<number, string> = {
  0: 'md:col-start-1',
  1: 'md:col-start-2',
  2: 'md:col-start-3',
  3: 'md:col-start-4',
  4: 'md:col-start-5',
  5: 'md:col-start-6',
};

const TABLET_COL_SPAN_CLASS: Record<number, string> = {
  1: 'md:col-span-1',
  2: 'md:col-span-2',
  3: 'md:col-span-3',
  4: 'md:col-span-4',
  5: 'md:col-span-5',
  6: 'md:col-span-6',
};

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

function expandWorkflowIfNoProfile(
  items: BentoLayoutItem[],
  fullCols: number,
): BentoLayoutItem[] {
  const hasProfile = items.some((item) => item.i === 'profile');
  if (hasProfile) return items;
  return items.map((item) =>
    item.i === 'ai-workflow' ? { ...item, x: 0, w: fullCols } : item,
  );
}

interface MeasuredState {
  viewport: BentoBreakpoint | null;
  spans: Partial<Record<BentoCardId, number>>;
}

export function BentoGridStatic({ layoutConfig, cards }: BentoGridStaticProps) {
  const [viewport, setViewport] = useState<BentoBreakpoint | null>(null);
  const [measured, setMeasured] = useState<MeasuredState>({
    viewport: null,
    spans: {},
  });
  const contentRefs = useRef<Partial<Record<BentoCardId, HTMLDivElement | null>>>({});

  const availableCardIds = useMemo(() => {
    const ids = new Set<BentoCardId>();
    for (const key of Object.keys(cards) as BentoCardId[]) {
      if (cards[key]) ids.add(key);
    }
    return ids;
  }, [cards]);

  const desktopItems = useMemo(
    () =>
      expandWorkflowIfNoProfile(
        filterActiveLayoutItems(layoutConfig.layouts.lg, availableCardIds),
        12,
      ),
    [layoutConfig.layouts.lg, availableCardIds],
  );

  const tabletItems = useMemo(
    () =>
      expandWorkflowIfNoProfile(
        filterActiveLayoutItems(layoutConfig.layouts.md, availableCardIds),
        6,
      ),
    [layoutConfig.layouts.md, availableCardIds],
  );

  const mobileItems = useMemo(
    () => filterActiveLayoutItems(layoutConfig.layouts.sm, availableCardIds),
    [layoutConfig.layouts.sm, availableCardIds],
  );

  const activeMultiColItems = useMemo(() => {
    if (viewport === 'md') return tabletItems;
    return desktopItems;
  }, [viewport, tabletItems, desktopItems]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const lgQuery = window.matchMedia('(min-width: 1024px)');
    const mdQuery = window.matchMedia('(min-width: 768px)');

    const syncViewport = () => {
      if (lgQuery.matches) {
        setViewport('lg');
      } else if (mdQuery.matches) {
        setViewport('md');
      } else {
        setViewport('sm');
      }
    };

    syncViewport();

    const attach = (mq: MediaQueryList) => {
      if (typeof mq.addEventListener === 'function') {
        mq.addEventListener('change', syncViewport);
        return () => mq.removeEventListener('change', syncViewport);
      }
      mq.addListener(syncViewport);
      return () => mq.removeListener(syncViewport);
    };

    const detachLg = attach(lgQuery);
    const detachMd = attach(mdQuery);
    return () => {
      detachLg();
      detachMd();
    };
  }, []);

  useIsomorphicLayoutEffect(() => {
    if (viewport !== 'lg' && viewport !== 'md') return;
    if (!layoutConfig.autoHeight) return;

    const measureAll = () => {
      const nextSpans: Partial<Record<BentoCardId, number>> = {};
      for (const item of activeMultiColItems) {
        const el = contentRefs.current[item.i];
        if (!el) continue;
        // Dùng offsetHeight để lấy chiều cao layout gốc, không bị ảnh hưởng bởi transform: scale() của CardReveal
        const height = Math.ceil(el.offsetHeight);
        if (height > 0) {
          nextSpans[item.i] = Math.max(
            8,
            Math.ceil((height + BENTO_GRID_GAP) / BENTO_GRID_ROW_UNIT),
          );
        }
      }

      setMeasured((prev) => {
        const prevKeys = Object.keys(prev.spans) as BentoCardId[];
        const nextKeys = Object.keys(nextSpans) as BentoCardId[];
        if (
          prev.viewport === viewport &&
          prevKeys.length === nextKeys.length &&
          nextKeys.every((key) => prev.spans[key] === nextSpans[key])
        ) {
          return prev;
        }
        return { viewport, spans: nextSpans };
      });
    };

    measureAll();

    if (typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(() => {
      measureAll();
    });

    for (const item of activeMultiColItems) {
      const el = contentRefs.current[item.i];
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [viewport, layoutConfig.autoHeight, activeMultiColItems]);

  const isTablet = viewport === 'md';
  const multiCols = isTablet ? 6 : 12;

  const allMeasured =
    (viewport === 'lg' || viewport === 'md') &&
    layoutConfig.autoHeight &&
    measured.viewport === viewport &&
    activeMultiColItems.length > 0 &&
    activeMultiColItems.every((item) => typeof measured.spans[item.i] === 'number');

  const resolvedMultiColItems = useMemo(() => {
    if (viewport !== 'lg' && viewport !== 'md') return activeMultiColItems;
    if (layoutConfig.autoHeight && !allMeasured) return activeMultiColItems;

    const itemsWithH = activeMultiColItems.map((item) => ({
      ...item,
      h: layoutConfig.autoHeight ? (measured.spans[item.i] ?? item.h) : item.h,
    }));

    return resolveGridPositions(itemsWithH, multiCols, layoutConfig.compactMode);
  }, [
    viewport,
    activeMultiColItems,
    layoutConfig.autoHeight,
    layoutConfig.compactMode,
    allMeasured,
    measured.spans,
    multiCols,
  ]);

  if (mobileItems.length === 0) {
    return null;
  }

  // SSR trước khi mount: render sẵn class responsive cho cả mobile, tablet (6 cột) và desktop (12 cột)
  if (viewport === null) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-4 items-start">
        {mobileItems.map((mobileItem) => {
          const tabletMatch =
            tabletItems.find((item) => item.i === mobileItem.i) ?? mobileItem;
          const desktopMatch =
            desktopItems.find((item) => item.i === mobileItem.i) ?? mobileItem;
          const mdStart = TABLET_COL_START_CLASS[tabletMatch.x] ?? 'md:col-start-1';
          const mdSpan = TABLET_COL_SPAN_CLASS[tabletMatch.w] ?? 'md:col-span-6';
          const lgStart = DESKTOP_COL_START_CLASS[desktopMatch.x] ?? 'lg:col-start-1';
          const lgSpan = DESKTOP_COL_SPAN_CLASS[desktopMatch.w] ?? 'lg:col-span-12';
          const content = cards[mobileItem.i];
          if (!content) return null;

          return (
            <div
              key={mobileItem.i}
              className={`${mdStart} ${mdSpan} ${lgStart} ${lgSpan}`}
            >
              {content}
            </div>
          );
        })}
      </div>
    );
  }

  // Mobile (< 768px): 1 cột dọc theo đúng thứ tự `layouts.sm`
  if (viewport === 'sm') {
    return (
      <div className="flex flex-col gap-4">
        {mobileItems.map((item, index) => {
          const content = cards[item.i];
          if (!content) return null;
          return (
            <CardReveal key={item.i} delay={Math.min(index * 0.04, 0.12)}>
              {content}
            </CardReveal>
          );
        })}
      </div>
    );
  }

  // Tablet (6 cột) hoặc Desktop (12 cột): đặt tọa độ tường minh (gridColumn + gridRow) đồng bộ 100% với Editor
  const gridColsClass = isTablet ? 'grid-cols-6' : 'grid-cols-12';
  const useExplicitRows = allMeasured || !layoutConfig.autoHeight;

  return (
    <div
      className={
        useExplicitRows
          ? `grid ${gridColsClass} gap-x-4 gap-y-0 auto-rows-[8px] items-start`
          : `grid ${gridColsClass} gap-4 items-start`
      }
    >
      {resolvedMultiColItems.map((item, index) => {
        const content = cards[item.i];
        if (!content) return null;

        const wrapperStyle: React.CSSProperties = useExplicitRows
          ? {
              gridColumn: `${item.x + 1} / span ${item.w}`,
              gridRow: `${item.y + 1} / span ${item.h}`,
            }
          : {
              gridColumn: `${item.x + 1} / span ${item.w}`,
            };

        return (
          <div
            key={item.i}
            style={wrapperStyle}
            className={
              allMeasured
                ? 'pb-4'
                : !layoutConfig.autoHeight
                  ? 'pb-4 h-full'
                  : undefined
            }
          >
            <CardReveal
              delay={(index % 3) * 0.05}
              className={!layoutConfig.autoHeight ? 'h-full' : undefined}
              innerClassName={!layoutConfig.autoHeight ? 'h-full' : undefined}
            >
              <div
                ref={(node) => {
                  contentRefs.current[item.i] = node;
                }}
                className={
                  !layoutConfig.autoHeight ? 'h-full bento-stretch-card' : undefined
                }
              >
                {content}
              </div>
            </CardReveal>
          </div>
        );
      })}
    </div>
  );
}
