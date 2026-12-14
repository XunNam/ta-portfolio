'use client';

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  GripVertical,
  Laptop,
  LayoutGrid,
  Maximize2,
  RotateCcw,
  Save,
  Sparkles,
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
  BENTO_CARD_CONSTRAINTS,
  BENTO_GRID_GAP,
  BENTO_GRID_ROW_UNIT,
  DEFAULT_BENTO_LAYOUT,
  filterActiveLayoutItems,
  normalizeBentoLayout,
} from '@/lib/bento-layout';
import type {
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

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export function BentoGridEditor({
  layoutConfig,
  cards,
  onSaved,
  onCancel,
}: BentoGridEditorProps) {
  const [draftConfig, setDraftConfig] = useState<BentoLayoutConfig>(() =>
    normalizeBentoLayout(layoutConfig),
  );
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);
  const [toast, setToast] = useState<{
    visible: boolean;
    message: string;
    status: 'success' | 'error';
  }>({ visible: false, message: '', status: 'success' });

  const contentRefs = useRef<Partial<Record<BentoCardId, HTMLDivElement | null>>>({});
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { width, containerRef, mounted } = useContainerWidth({
    measureBeforeMount: false,
    initialWidth: 1152,
  });

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', sync);
      return () => mq.removeEventListener('change', sync);
    }
    mq.addListener(sync);
    return () => mq.removeListener(sync);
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
    () => filterActiveLayoutItems(draftConfig.layouts.lg, availableCardIds),
    [draftConfig.layouts.lg, availableCardIds],
  );

  // Tự động đo chiều cao nội dung thực tế mỗi khi autoHeight = true hoặc đổi độ rộng w
  useIsomorphicLayoutEffect(() => {
    if (!draftConfig.autoHeight || !isDesktop) return;

    const measureAndSyncHeights = () => {
      const measuredHeights = new Map<BentoCardId, number>();

      for (const item of activeItems) {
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

      setDraftConfig((prev) => {
        let changed = false;
        const nextLg = prev.layouts.lg.map((item) => {
          const nextH = measuredHeights.get(item.i);
          if (typeof nextH === 'number' && nextH !== item.h) {
            changed = true;
            return { ...item, h: nextH };
          }
          return item;
        });

        if (!changed) return prev;
        return {
          ...prev,
          layouts: {
            ...prev.layouts,
            lg: nextLg,
          },
        };
      });
    };

    measureAndSyncHeights();

    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      measureAndSyncHeights();
    });

    for (const item of activeItems) {
      const el = contentRefs.current[item.i];
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [draftConfig.autoHeight, isDesktop, activeItems, width]);

  const rglLayout: Layout = useMemo(() => {
    return activeItems.map((item) => {
      const constraints = BENTO_CARD_CONSTRAINTS[item.i];
      return {
        i: item.i,
        x: item.x,
        y: item.y,
        w: item.w,
        h: item.h,
        minW: item.minW ?? constraints.minW,
        maxW: item.maxW ?? constraints.maxW,
        minH: 8,
      };
    });
  }, [activeItems]);

  const handleRglLayoutChange = useCallback((nextLayout: Layout) => {
    const byId = new Map<string, LayoutItem>(nextLayout.map((item) => [item.i, item]));

    setDraftConfig((prev) => {
      let changed = false;
      const nextLg: BentoLayoutItem[] = prev.layouts.lg.map((existing) => {
        const updated = byId.get(existing.i);
        if (!updated) return existing;
        const nextH = prev.autoHeight ? existing.h : updated.h;
        if (
          existing.x === updated.x &&
          existing.y === updated.y &&
          existing.w === updated.w &&
          existing.h === nextH
        ) {
          return existing;
        }
        changed = true;
        return {
          ...existing,
          x: updated.x,
          y: updated.y,
          w: updated.w,
          h: nextH,
        };
      });

      if (!changed) return prev;
      return {
        ...prev,
        layouts: {
          ...prev.layouts,
          lg: nextLg,
        },
      };
    });
  }, []);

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
      <div className="p-3.5 md:p-4 rounded-[12px] bg-[var(--bg-surface)] border-2 border-[var(--accent-primary)]/40 tactile-shadow flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] font-mono text-[11px] font-semibold uppercase tracking-[0.04em]">
            <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Chỉnh sửa WYSIWYG · 12 cột</span>
          </span>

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
              Tự động lấp chỗ trống:{' '}
              {draftConfig.compactMode === 'vertical' ? 'BẬT' : 'TẮT'}
            </span>
          </button>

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

        <div className="flex flex-wrap items-center gap-2">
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
            disabled={saving || resetting || !isDesktop}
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

      {!isDesktop ? (
        <div className="p-5 rounded-[12px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] flex items-start gap-3">
          <Laptop className="w-5 h-5 text-[var(--accent-primary)] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-display font-semibold text-[15px] text-[var(--text-primary)]">
              Vui lòng mở trên màn hình máy tính (≥ 1024px) để kéo-thả lưới 12 cột
            </p>
            <p className="text-[13px] text-[var(--text-secondary)]">
              Chế độ kéo-thả hiện hỗ trợ bố cục 12 cột trên Desktop. Sắp xếp riêng cho điện thoại sẽ được mở ở Giai đoạn 3.
            </p>
          </div>
        </div>
      ) : (
        <div
          ref={containerRef}
          className="bento-editor-canvas rounded-[14px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)]/35 p-2 md:p-3"
        >
          <p className="px-1 pb-2.5 font-mono text-[11px] text-[var(--text-muted)] flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 text-[var(--accent-secondary)]" aria-hidden="true" />
            <span>
              Kéo thanh nắm trên đầu mỗi thẻ để di chuyển vị trí · Kéo cạnh trái/phải để đổi độ rộng cột.
            </span>
          </p>

          {mounted && width > 0 && (
            <GridLayout
              width={width}
              layout={rglLayout}
              gridConfig={{
                cols: 12,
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
                enabled: true,
                handles: draftConfig.autoHeight ? ['e', 'w'] : ['e', 's', 'se'],
              }}
              compactor={
                draftConfig.compactMode === 'vertical'
                  ? verticalCompactor
                  : noCompactor
              }
              onLayoutChange={handleRglLayoutChange}
            >
              {activeItems.map((item) => {
                const content = cards[item.i];
                if (!content) return null;

                return (
                  <div key={item.i} className="group relative">
                    <div
                      className={`pb-4 ${
                        draftConfig.autoHeight ? '' : 'h-full'
                      }`.trim()}
                    >
                      <div
                        ref={(node) => {
                          contentRefs.current[item.i] = node;
                        }}
                        className={`relative rounded-[12px] ring-1 ring-[var(--accent-primary)]/30 ${
                          draftConfig.autoHeight ? '' : 'h-full overflow-auto'
                        }`.trim()}
                      >
                        {/* Thanh nắm kéo đặt nổi trên đầu thẻ */}
                        <div className="bento-drag-handle flex items-center justify-between gap-2 px-3 py-1.5 bg-[var(--accent-primary-soft)] border-b border-[var(--accent-primary)]/25 rounded-t-[12px] cursor-grab active:cursor-grabbing select-none">
                          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[var(--accent-primary)]">
                            <GripVertical className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{CARD_DISPLAY_LABEL[item.i]}</span>
                          </span>
                          <span className="font-mono text-[11px] font-medium text-[var(--text-secondary)]">
                            {item.w}/12 cột · ({item.x},{item.y})
                          </span>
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
      )}

      <Toast
        visible={toast.visible}
        message={toast.message}
        status={toast.status}
        onClose={() => setToast((prev) => ({ ...prev, visible: false }))}
      />
    </div>
  );
}
