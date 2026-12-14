'use client';

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  GripVertical,
  LayoutGrid,
  Maximize2,
  Monitor,
  Plus,
  RotateCcw,
  Save,
  Smartphone,
  Sparkles,
  Tablet,
  X,
} from 'lucide-react';
import {
  GridLayout,
  noCompactor,
  useContainerWidth,
  verticalCompactor,
  type Layout,
  type LayoutItem,
} from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import { Toast } from '@/components/ui/Toast';
import {
  BENTO_BREAKPOINT_COLS,
  BENTO_CARD_CONSTRAINTS,
  BENTO_GRID_GAP,
  BENTO_GRID_ROW_UNIT,
  DEFAULT_BENTO_LAYOUT,
  filterActiveLayoutItems,
  getHiddenCardIds,
  moveMobileCard,
  normalizeBentoLayout,
  resolveGridPositions,
  setCardHiddenAcrossBreakpoints,
} from '@/lib/bento-layout';
import type {
  BentoBreakpoint,
  BentoCardId,
  BentoCompactMode,
  BentoLayoutConfig,
  BentoLayoutItem,
} from '@/types/portfolio';
import './bento-editor.css';

export interface BentoGridEditorProps {
  layoutConfig: BentoLayoutConfig;
  cards: Partial<Record<BentoCardId, React.ReactNode>>;
  onSaved: (nextConfig: BentoLayoutConfig) => void;
  onCancel: () => void;
}

const CARD_DISPLAY_LABEL: Record<BentoCardId, string> = {
  profile: 'Hồ sơ · Góc cá nhân',
  'ai-workflow': 'Giới thiệu · Quy trình AI',
  spotify: 'Âm nhạc · Spotify Stats',
  'tech-stack': 'Công nghệ · Bộ công cụ',
  contact: 'Kết nối · Liên hệ',
};

const BREAKPOINT_TABS: Array<{
  id: BentoBreakpoint;
  label: string;
  colsLabel: string;
  icon: 'desktop' | 'tablet' | 'mobile';
}> = [
  { id: 'lg', label: 'Desktop', colsLabel: '12 cột', icon: 'desktop' },
  { id: 'md', label: 'Tablet', colsLabel: '6 cột', icon: 'tablet' },
  { id: 'sm', label: 'Mobile', colsLabel: '1 cột', icon: 'mobile' },
];

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

function getInitialBreakpoint(): BentoBreakpoint {
  if (typeof window === 'undefined') return 'lg';
  if (window.matchMedia('(min-width: 1024px)').matches) return 'lg';
  if (window.matchMedia('(min-width: 768px)').matches) return 'md';
  return 'sm';
}

interface BentoEditorCanvasProps {
  breakpoint: BentoBreakpoint;
  items: BentoLayoutItem[];
  compactMode: BentoCompactMode;
  autoHeight: boolean;
  cards: Partial<Record<BentoCardId, React.ReactNode>>;
  onUpdateBreakpointItems: (
    breakpoint: BentoBreakpoint,
    updater: (currentItems: BentoLayoutItem[]) => BentoLayoutItem[],
  ) => void;
  onHideCard: (cardId: BentoCardId) => void;
  onMoveMobile: (cardId: BentoCardId, direction: 'up' | 'down') => void;
}

function BentoEditorCanvas({
  breakpoint,
  items,
  compactMode,
  autoHeight,
  cards,
  onUpdateBreakpointItems,
  onHideCard,
  onMoveMobile,
}: BentoEditorCanvasProps) {
  const contentRefs = useRef<Partial<Record<BentoCardId, HTMLDivElement | null>>>({});
  const { width, containerRef, mounted, measureWidth } = useContainerWidth({
    measureBeforeMount: true,
    initialWidth: breakpoint === 'sm' ? 420 : breakpoint === 'md' ? 768 : 1152,
  });

  useIsomorphicLayoutEffect(() => {
    measureWidth();
  }, [measureWidth]);

  const activeCols = BENTO_BREAKPOINT_COLS[breakpoint];
  const isMobileEditor = breakpoint === 'sm';

  // Tự động đo chiều cao nội dung thực tế cho đúng breakpoint đang gắn trên canvas này
  useIsomorphicLayoutEffect(() => {
    if (!autoHeight || !mounted || width <= 0) return;

    const measureAndSyncHeights = () => {
      const measuredHeights = new Map<BentoCardId, number>();

      for (const item of items) {
        const el = contentRefs.current[item.i];
        if (!el) continue;
        const px = Math.ceil(el.getBoundingClientRect().height);
        if (px > 0) {
          const nextH = Math.max(
            8,
            Math.ceil((px + BENTO_GRID_GAP) / BENTO_GRID_ROW_UNIT),
          );
          measuredHeights.set(item.i, nextH);
        }
      }

      if (measuredHeights.size === 0) return;

      onUpdateBreakpointItems(breakpoint, (currentItems) => {
        const activeIdSet = new Set(items.map((it) => it.i));
        let heightChanged = false;

        const updatedActive = currentItems
          .filter((item) => activeIdSet.has(item.i))
          .map((item) => {
            const nextH = measuredHeights.get(item.i);
            if (typeof nextH === 'number' && nextH !== item.h) {
              heightChanged = true;
              return { ...item, h: nextH };
            }
            return item;
          });

        if (!heightChanged) return currentItems;

        const resolvedActive = isMobileEditor
          ? updatedActive
          : resolveGridPositions(updatedActive, activeCols, compactMode);

        const resolvedById = new Map(resolvedActive.map((item) => [item.i, item]));
        return currentItems.map((item) => resolvedById.get(item.i) ?? item);
      });
    };

    measureAndSyncHeights();

    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      measureAndSyncHeights();
    });

    for (const item of items) {
      const el = contentRefs.current[item.i];
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [
    autoHeight,
    mounted,
    width,
    breakpoint,
    activeCols,
    compactMode,
    isMobileEditor,
    items,
    onUpdateBreakpointItems,
  ]);

  const rglLayout: Layout = useMemo(() => {
    return items.map((item) => {
      if (isMobileEditor) {
        return {
          i: item.i,
          x: 0,
          y: item.y,
          w: 1,
          h: item.h,
          minW: 1,
          maxW: 1,
          minH: 14,
        };
      }

      const constraints = BENTO_CARD_CONSTRAINTS[item.i];
      const maxW = Math.min(activeCols, item.maxW ?? constraints.maxW);
      const minW = Math.min(maxW, item.minW ?? constraints.minW);

      return {
        i: item.i,
        x: Math.min(item.x, Math.max(0, activeCols - Math.min(item.w, maxW))),
        y: item.y,
        w: Math.max(minW, Math.min(maxW, item.w)),
        h: item.h,
        minW,
        maxW,
        minH: 14,
      };
    });
  }, [items, activeCols, isMobileEditor]);

  const handleRglLayoutChange = useCallback(
    (nextLayout: Layout) => {
      const byId = new Map<string, LayoutItem>(nextLayout.map((item) => [item.i, item]));

      onUpdateBreakpointItems(breakpoint, (currentItems) => {
        let changed = false;
        const nextList: BentoLayoutItem[] = currentItems.map((existing) => {
          const updated = byId.get(existing.i);
          if (!updated) return existing;
          const nextH = autoHeight ? existing.h : updated.h;
          const nextX = isMobileEditor ? 0 : updated.x;
          const nextW = isMobileEditor ? 1 : updated.w;

          if (
            existing.x === nextX &&
            existing.y === updated.y &&
            existing.w === nextW &&
            existing.h === nextH
          ) {
            return existing;
          }
          changed = true;
          return {
            ...existing,
            x: nextX,
            y: updated.y,
            w: nextW,
            h: nextH,
          };
        });

        return changed ? nextList : currentItems;
      });
    },
    [breakpoint, autoHeight, isMobileEditor, onUpdateBreakpointItems],
  );

  const canvasWidthClass =
    breakpoint === 'sm'
      ? 'max-w-[420px] mx-auto'
      : breakpoint === 'md'
        ? 'max-w-[768px] mx-auto'
        : 'w-full';

  return (
    <div className={canvasWidthClass}>
      <div
        ref={containerRef}
        className="bento-editor-canvas rounded-[14px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)]/35 p-2 md:p-3"
      >
        <p className="px-1 pb-2.5 font-mono text-[11px] text-[var(--text-muted)] flex items-center gap-1.5">
          <Check className="w-3.5 h-3.5 text-[var(--accent-secondary)] shrink-0" aria-hidden="true" />
          <span>
            {isMobileEditor
              ? 'Chế độ Mobile (1 cột): Kéo thẻ hoặc bấm mũi tên Lên / Xuống để sắp xếp thứ tự hiển thị trên điện thoại.'
              : `Chế độ ${breakpoint === 'lg' ? 'Desktop (12 cột)' : 'Tablet (6 cột)'}: Kéo thanh nắm đầu thẻ để di chuyển · Kéo cạnh trái/phải để đổi độ rộng.`}
          </span>
        </p>

        {mounted && width > 0 && (
          <GridLayout
            width={width}
            layout={rglLayout}
            gridConfig={{
              cols: activeCols,
              rowHeight: BENTO_GRID_ROW_UNIT,
              margin: [BENTO_GRID_GAP, 0],
              containerPadding: [0, 0],
              maxRows: Infinity,
            }}
            dragConfig={{
              enabled: true,
              bounded: false,
              handle: '.bento-drag-handle',
              cancel: 'a, button, input, textarea',
              threshold: 4,
            }}
            resizeConfig={{
              enabled: !isMobileEditor,
              handles: autoHeight ? ['e', 'w'] : ['e', 'w', 's', 'se'],
            }}
            compactor={
              isMobileEditor || compactMode === 'vertical'
                ? verticalCompactor
                : noCompactor
            }
            onLayoutChange={handleRglLayoutChange}
          >
            {items.map((item, index) => {
              const content = cards[item.i];
              if (!content) return null;

              return (
                <div key={item.i} className="group relative">
                  <div className={`pb-4 ${autoHeight ? '' : 'h-full'}`.trim()}>
                    <div
                      ref={(node) => {
                        contentRefs.current[item.i] = node;
                      }}
                      className={`relative rounded-[12px] ring-1 ring-[var(--accent-primary)]/35 ${
                        autoHeight ? '' : 'h-full bento-stretch-card'
                      }`.trim()}
                    >
                      {/* Thanh nắm kéo phủ khớp đúng phần header của BentoCard để không làm tăng chiều cao thẻ */}
                      <div className="bento-drag-handle absolute inset-x-0 top-0 z-10 min-h-[39px] flex items-center justify-between gap-2 px-3 py-1.5 bg-[var(--bg-surface-elevated)]/95 backdrop-blur-sm border-b border-[var(--accent-primary)]/30 rounded-t-[12px] cursor-grab active:cursor-grabbing select-none">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[var(--accent-primary)] min-w-0 truncate">
                          <GripVertical className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">{CARD_DISPLAY_LABEL[item.i]}</span>
                        </span>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {isMobileEditor ? (
                            <>
                              <button
                                type="button"
                                title="Đưa lên trên"
                                aria-label={`Đưa ${CARD_DISPLAY_LABEL[item.i]} lên trên`}
                                disabled={index === 0}
                                onClick={() => onMoveMobile(item.i, 'up')}
                                className="p-1 rounded hover:bg-[var(--bg-surface)] text-[var(--text-primary)] disabled:opacity-35 cursor-pointer"
                              >
                                <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                title="Đưa xuống dưới"
                                aria-label={`Đưa ${CARD_DISPLAY_LABEL[item.i]} xuống dưới`}
                                disabled={index === items.length - 1}
                                onClick={() => onMoveMobile(item.i, 'down')}
                                className="p-1 rounded hover:bg-[var(--bg-surface)] text-[var(--text-primary)] disabled:opacity-35 cursor-pointer"
                              >
                                <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            </>
                          ) : (
                            <span className="font-mono text-[11px] font-medium text-[var(--text-secondary)]">
                              {item.w}/{activeCols} cột
                            </span>
                          )}

                          <button
                            type="button"
                            title="Ẩn thẻ này khỏi trang chủ"
                            aria-label={`Ẩn thẻ ${CARD_DISPLAY_LABEL[item.i]}`}
                            disabled={items.length <= 1}
                            onClick={() => onHideCard(item.i)}
                            className="p-1 rounded hover:bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--status-error)] disabled:opacity-35 transition-colors cursor-pointer"
                          >
                            <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      {content}
                    </div>
                  </div>
                </div>
              );
            })}
          </GridLayout>
        )}
      </div>
    </div>
  );
}

export function BentoGridEditor({
  layoutConfig,
  cards,
  onSaved,
  onCancel,
}: BentoGridEditorProps) {
  const [draftConfig, setDraftConfig] = useState<BentoLayoutConfig>(() =>
    normalizeBentoLayout(layoutConfig),
  );
  const [activeBreakpoint, setActiveBreakpoint] = useState<BentoBreakpoint>(
    getInitialBreakpoint,
  );
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [toast, setToast] = useState<{
    visible: boolean;
    message: string;
    status: 'success' | 'error';
  }>({ visible: false, message: '', status: 'success' });

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = useCallback((message: string, status: 'success' | 'error') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ visible: true, message, status });
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 3200);
  }, []);

  const availableCardIds = useMemo(() => {
    const ids = new Set<BentoCardId>();
    for (const key of Object.keys(cards) as BentoCardId[]) {
      if (cards[key]) ids.add(key);
    }
    return ids;
  }, [cards]);

  const activeItems = useMemo(
    () =>
      filterActiveLayoutItems(
        draftConfig.layouts[activeBreakpoint],
        availableCardIds,
      ),
    [draftConfig.layouts, activeBreakpoint, availableCardIds],
  );

  const hiddenCardIds = useMemo(
    () => getHiddenCardIds(draftConfig, availableCardIds),
    [draftConfig, availableCardIds],
  );

  const isMobileEditor = activeBreakpoint === 'sm';

  const handleUpdateBreakpointItems = useCallback(
    (
      targetBreakpoint: BentoBreakpoint,
      updater: (currentItems: BentoLayoutItem[]) => BentoLayoutItem[],
    ) => {
      setDraftConfig((prev) => {
        const current = prev.layouts[targetBreakpoint];
        const next = updater(current);
        if (next === current) return prev;
        return {
          ...prev,
          layouts: {
            ...prev.layouts,
            [targetBreakpoint]: next,
          },
        };
      });
    },
    [],
  );

  const toggleCompactMode = () => {
    setDraftConfig((prev) => {
      const nextMode: BentoCompactMode =
        prev.compactMode === 'vertical' ? 'none' : 'vertical';
      return {
        ...prev,
        compactMode: nextMode,
      };
    });
  };

  const toggleAutoHeight = () => {
    setDraftConfig((prev) => ({
      ...prev,
      autoHeight: !prev.autoHeight,
    }));
  };

  const handleHideCard = useCallback(
    (cardId: BentoCardId) => {
      if (activeItems.length <= 1) {
        showToast('Cần giữ lại ít nhất 1 thẻ hiển thị trên lưới.', 'error');
        return;
      }
      setDraftConfig((prev) => setCardHiddenAcrossBreakpoints(prev, cardId, true));
    },
    [activeItems.length, showToast],
  );

  const handleShowCard = (cardId: BentoCardId) => {
    setDraftConfig((prev) => setCardHiddenAcrossBreakpoints(prev, cardId, false));
  };

  const handleMoveMobile = useCallback(
    (cardId: BentoCardId, direction: 'up' | 'down') => {
      setDraftConfig((prev) => ({
        ...prev,
        layouts: {
          ...prev.layouts,
          sm: moveMobileCard(prev.layouts.sm, cardId, direction, availableCardIds),
        },
      }));
    },
    [availableCardIds],
  );

  const handleResetDefault = async () => {
    setResetting(true);
    try {
      const res = await fetch('/api/admin/bento-layout', {
        method: 'DELETE',
      });
      const data = (await res.json()) as {
        bentoLayout?: BentoLayoutConfig;
        error?: string;
      };
      if (!res.ok) {
        showToast(data.error || 'Không thể khôi phục bố cục mặc định.', 'error');
        return;
      }
      const next = normalizeBentoLayout(data.bentoLayout ?? DEFAULT_BENTO_LAYOUT);
      setDraftConfig(next);
      onSaved(next);
      showToast('Đã khôi phục bố cục mặc định.', 'success');
    } catch {
      showToast('Lỗi kết nối khi khôi phục bố cục mặc định.', 'error');
    } finally {
      setResetting(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const normalized = normalizeBentoLayout(draftConfig);
      const res = await fetch('/api/admin/bento-layout', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ bentoLayout: normalized }),
      });

      const data = (await res.json()) as {
        bentoLayout?: BentoLayoutConfig;
        error?: string;
      };

      if (!res.ok) {
        showToast(data.error || 'Không thể lưu bố cục Bento.', 'error');
        return;
      }

      const saved = normalizeBentoLayout(data.bentoLayout ?? normalized);
      showToast('Đã lưu bố cục Bento thành công!', 'success');
      onSaved(saved);
    } catch {
      showToast('Lỗi kết nối tới máy chủ khi lưu bố cục.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Thanh công cụ WYSIWYG dành cho Admin */}
      <div className="p-3.5 md:p-4 rounded-[12px] bg-[var(--bg-surface)] border-2 border-[var(--accent-primary)]/40 tactile-shadow space-y-3">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] font-mono text-[11px] font-semibold uppercase tracking-[0.04em]">
              <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Chế độ WYSIWYG</span>
            </span>

            {/* Chuyển đổi màn hình Desktop / Tablet / Mobile */}
            <div
              role="group"
              aria-label="Chọn kích thước màn hình chỉnh sửa"
              className="inline-flex items-center p-1 rounded-[9px] bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] gap-1"
            >
              {BREAKPOINT_TABS.map((tab) => {
                const isActive = activeBreakpoint === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveBreakpoint(tab.id)}
                    className={`min-h-[32px] px-2.5 py-1 rounded-[6px] text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {tab.icon === 'desktop' && (
                      <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    {tab.icon === 'tablet' && (
                      <Tablet className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    {tab.icon === 'mobile' && (
                      <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{tab.label}</span>
                    <span className="font-mono text-[10px] opacity-80 hidden sm:inline">
                      ({tab.colsLabel})
                    </span>
                  </button>
                );
              })}
            </div>

            {!isMobileEditor && (
              <button
                type="button"
                onClick={toggleCompactMode}
                className={`min-h-[36px] px-3 py-1.5 rounded-[8px] border text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  draftConfig.compactMode === 'vertical'
                    ? 'bg-[var(--accent-secondary-soft)] border-[var(--accent-secondary)] text-[var(--accent-secondary)]'
                    : 'bg-[var(--bg-surface-elevated)] border-[var(--border-hairline)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  Lấp chỗ trống:{' '}
                  {draftConfig.compactMode === 'vertical' ? 'BẬT' : 'TẮT'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={toggleAutoHeight}
              className={`min-h-[36px] px-3 py-1.5 rounded-[8px] border text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                draftConfig.autoHeight
                  ? 'bg-[var(--accent-primary-soft)] border-[var(--accent-primary)] text-[var(--accent-primary)]'
                  : 'bg-[var(--bg-surface-elevated)] border-[var(--border-hairline)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
              }`}
            >
              <Maximize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Auto-height: {draftConfig.autoHeight ? 'BẬT' : 'THỦ CÔNG'}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void handleResetDefault()}
              disabled={saving || resetting}
              className="min-h-[38px] px-3 py-1.5 rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{resetting ? 'Đang khôi phục...' : 'Mặc định'}</span>
            </button>

            <button
              type="button"
              onClick={onCancel}
              disabled={saving || resetting}
              className="min-h-[38px] px-3 py-1.5 rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <X className="w-4 h-4" aria-hidden="true" />
              <span>Hủy</span>
            </button>

            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={saving || resetting}
              className="min-h-[38px] px-4 py-1.5 rounded-[8px] border border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] hover:bg-[var(--accent-primary-hover)] text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              {saving ? (
                <span>Đang lưu...</span>
              ) : (
                <>
                  <Save className="w-4 h-4" aria-hidden="true" />
                  <span>Lưu bố cục</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Khay khôi phục các thẻ đang bị ẩn */}
        {hiddenCardIds.length > 0 && (
          <div className="pt-2.5 border-t border-[var(--border-hairline)] flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.04em] text-[var(--text-muted)] mr-1">
              Thẻ đang ẩn:
            </span>
            {hiddenCardIds.map((cardId) => (
              <button
                key={cardId}
                type="button"
                onClick={() => handleShowCard(cardId)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] hover:border-[var(--accent-secondary)] text-[12px] font-medium text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[var(--accent-secondary)]" aria-hidden="true" />
                <Eye className="w-3.5 h-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                <span>{CARD_DISPLAY_LABEL[cardId]}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Remount hoàn toàn canvas khi đổi breakpoint để tránh rò rỉ width/ResizeObserver giữa các tab */}
      <BentoEditorCanvas
        key={activeBreakpoint}
        breakpoint={activeBreakpoint}
        items={activeItems}
        compactMode={draftConfig.compactMode}
        autoHeight={draftConfig.autoHeight}
        cards={cards}
        onUpdateBreakpointItems={handleUpdateBreakpointItems}
        onHideCard={handleHideCard}
        onMoveMobile={handleMoveMobile}
      />

      <Toast
        visible={toast.visible}
        message={toast.message}
        status={toast.status}
        onClose={() => setToast((prev) => ({ ...prev, visible: false }))}
      />
    </div>
  );
}
