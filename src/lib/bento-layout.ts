import type {
  BentoBreakpoint,
  BentoCardId,
  BentoCompactMode,
  BentoLayoutConfig,
  BentoLayoutItem,
} from '@/types/portfolio';

export const BENTO_CARD_IDS: readonly BentoCardId[] = [
  'profile',
  'ai-workflow',
  'spotify',
  'tech-stack',
  'contact',
] as const;

export const BENTO_GRID_ROW_UNIT = 8;
export const BENTO_GRID_GAP = 16;

export const BENTO_BREAKPOINT_COLS: Record<BentoBreakpoint, number> = {
  lg: 12,
  md: 6,
  sm: 1,
};

export const BENTO_CARD_CONSTRAINTS: Record<
  BentoCardId,
  { minW: number; maxW: number }
> = {
  profile: { minW: 4, maxW: 12 },
  'ai-workflow': { minW: 5, maxW: 12 },
  spotify: { minW: 4, maxW: 12 },
  'tech-stack': { minW: 4, maxW: 12 },
  contact: { minW: 4, maxW: 12 },
};

export const DEFAULT_BENTO_LAYOUT: BentoLayoutConfig = {
  version: 1,
  compactMode: 'vertical',
  autoHeight: true,
  layouts: {
    lg: [
      { i: 'profile', x: 0, y: 0, w: 5, h: 48, minW: 4, maxW: 12 },
      { i: 'ai-workflow', x: 5, y: 0, w: 7, h: 42, minW: 5, maxW: 12 },
      { i: 'spotify', x: 0, y: 48, w: 5, h: 26, minW: 4, maxW: 12 },
      { i: 'contact', x: 5, y: 42, w: 7, h: 36, minW: 4, maxW: 12 },
      { i: 'tech-stack', x: 0, y: 74, w: 5, h: 30, minW: 4, maxW: 12 },
    ],
    md: [
      { i: 'profile', x: 0, y: 0, w: 3, h: 48, minW: 2, maxW: 6 },
      { i: 'ai-workflow', x: 3, y: 0, w: 3, h: 48, minW: 3, maxW: 6 },
      { i: 'spotify', x: 0, y: 48, w: 3, h: 26, minW: 2, maxW: 6 },
      { i: 'contact', x: 3, y: 48, w: 3, h: 36, minW: 2, maxW: 6 },
      { i: 'tech-stack', x: 0, y: 84, w: 6, h: 28, minW: 2, maxW: 6 },
    ],
    sm: [
      { i: 'profile', x: 0, y: 0, w: 1, h: 48, minW: 1, maxW: 1 },
      { i: 'ai-workflow', x: 0, y: 48, w: 1, h: 48, minW: 1, maxW: 1 },
      { i: 'spotify', x: 0, y: 96, w: 1, h: 26, minW: 1, maxW: 1 },
      { i: 'tech-stack', x: 0, y: 122, w: 1, h: 30, minW: 1, maxW: 1 },
      { i: 'contact', x: 0, y: 152, w: 1, h: 36, minW: 1, maxW: 1 },
    ],
  },
};

function isBentoCardId(value: unknown): value is BentoCardId {
  return (
    typeof value === 'string' &&
    (BENTO_CARD_IDS as readonly string[]).includes(value)
  );
}

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  const rounded = Math.round(value);
  return Math.max(min, Math.min(max, rounded));
}

function normalizeBreakpointItems(
  rawItems: unknown,
  breakpoint: BentoBreakpoint,
): BentoLayoutItem[] {
  const maxCols = BENTO_BREAKPOINT_COLS[breakpoint];
  const defaults = DEFAULT_BENTO_LAYOUT.layouts[breakpoint];
  const defaultById = new Map<BentoCardId, BentoLayoutItem>(
    defaults.map((item) => [item.i, item]),
  );

  const parsedById = new Map<BentoCardId, BentoLayoutItem>();

  if (Array.isArray(rawItems)) {
    for (const entry of rawItems) {
      if (!entry || typeof entry !== 'object') continue;
      const item = entry as Record<string, unknown>;
      if (!isBentoCardId(item.i)) continue;
      if (parsedById.has(item.i)) continue;

      const fallback = defaultById.get(item.i)!;
      const baseConstraint = BENTO_CARD_CONSTRAINTS[item.i];
      const minW =
        breakpoint === 'sm'
          ? 1
          : Math.min(
              maxCols,
              clampInt(
                item.minW,
                1,
                maxCols,
                Math.min(maxCols, fallback.minW ?? baseConstraint.minW),
              ),
            );
      const maxW =
        breakpoint === 'sm'
          ? 1
          : Math.max(
              minW,
              clampInt(
                item.maxW,
                minW,
                maxCols,
                Math.min(maxCols, fallback.maxW ?? baseConstraint.maxW),
              ),
            );

      const w =
        breakpoint === 'sm'
          ? 1
          : clampInt(item.w, minW, maxW, Math.min(maxCols, fallback.w));
      const x =
        breakpoint === 'sm'
          ? 0
          : clampInt(item.x, 0, Math.max(0, maxCols - w), Math.min(fallback.x, maxCols - w));
      const y = clampInt(item.y, 0, 5000, fallback.y);
      const h = clampInt(item.h, 8, 500, fallback.h);

      parsedById.set(item.i, {
        i: item.i,
        x,
        y,
        w,
        h,
        minW,
        maxW,
        ...(typeof item.hidden === 'boolean' ? { hidden: item.hidden } : {}),
      });
    }
  }

  return defaults.map((fallback) => parsedById.get(fallback.i) ?? { ...fallback });
}

export function normalizeBentoLayout(raw: unknown): BentoLayoutConfig {
  if (!raw || typeof raw !== 'object') {
    return {
      version: DEFAULT_BENTO_LAYOUT.version,
      compactMode: DEFAULT_BENTO_LAYOUT.compactMode,
      autoHeight: DEFAULT_BENTO_LAYOUT.autoHeight,
      layouts: {
        lg: DEFAULT_BENTO_LAYOUT.layouts.lg.map((item) => ({ ...item })),
        md: DEFAULT_BENTO_LAYOUT.layouts.md.map((item) => ({ ...item })),
        sm: DEFAULT_BENTO_LAYOUT.layouts.sm.map((item) => ({ ...item })),
      },
    };
  }

  const record = raw as Record<string, unknown>;
  const rawLayouts =
    record.layouts && typeof record.layouts === 'object'
      ? (record.layouts as Record<string, unknown>)
      : {};

  const compactMode: BentoCompactMode =
    record.compactMode === 'none' ? 'none' : 'vertical';
  const autoHeight =
    typeof record.autoHeight === 'boolean'
      ? record.autoHeight
      : DEFAULT_BENTO_LAYOUT.autoHeight;
  const version =
    typeof record.version === 'number' && Number.isFinite(record.version)
      ? Math.max(1, Math.round(record.version))
      : DEFAULT_BENTO_LAYOUT.version;

  return {
    version,
    compactMode,
    autoHeight,
    layouts: {
      lg: normalizeBreakpointItems(rawLayouts.lg, 'lg'),
      md: normalizeBreakpointItems(rawLayouts.md, 'md'),
      sm: normalizeBreakpointItems(rawLayouts.sm, 'sm'),
    },
  };
}

export function sortLayoutItems(items: BentoLayoutItem[]): BentoLayoutItem[] {
  return [...items].sort((a, b) => {
    if (a.y !== b.y) return a.y - b.y;
    if (a.x !== b.x) return a.x - b.x;
    return BENTO_CARD_IDS.indexOf(a.i) - BENTO_CARD_IDS.indexOf(b.i);
  });
}

export function filterActiveLayoutItems(
  items: BentoLayoutItem[],
  availableCardIds: Set<BentoCardId>,
): BentoLayoutItem[] {
  return sortLayoutItems(items).filter(
    (item) => availableCardIds.has(item.i) && !item.hidden,
  );
}

export function setCardHiddenAcrossBreakpoints(
  config: BentoLayoutConfig,
  cardId: BentoCardId,
  hidden: boolean,
): BentoLayoutConfig {
  const updateList = (list: BentoLayoutItem[]): BentoLayoutItem[] =>
    list.map((item) => (item.i === cardId ? { ...item, hidden } : item));

  return {
    ...config,
    layouts: {
      lg: updateList(config.layouts.lg),
      md: updateList(config.layouts.md),
      sm: updateList(config.layouts.sm),
    },
  };
}

export function getHiddenCardIds(
  config: BentoLayoutConfig,
  availableCardIds: Set<BentoCardId>,
): BentoCardId[] {
  const hiddenSet = new Set<BentoCardId>();
  for (const item of config.layouts.lg) {
    if (availableCardIds.has(item.i) && item.hidden) {
      hiddenSet.add(item.i);
    }
  }
  return BENTO_CARD_IDS.filter((id) => hiddenSet.has(id));
}

export function moveMobileCard(
  items: BentoLayoutItem[],
  cardId: BentoCardId,
  direction: 'up' | 'down',
  availableCardIds?: Set<BentoCardId>,
): BentoLayoutItem[] {
  const sorted = sortLayoutItems(items);
  const visible = sorted.filter(
    (item) => (!availableCardIds || availableCardIds.has(item.i)) && !item.hidden,
  );
  const currentIndex = visible.findIndex((item) => item.i === cardId);
  if (currentIndex === -1) return sorted;

  const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
  if (targetIndex < 0 || targetIndex >= visible.length) return sorted;

  const reordered = [...visible];
  const [moved] = reordered.splice(currentIndex, 1);
  reordered.splice(targetIndex, 0, moved);

  let cursorY = 0;
  const updatedVisible = reordered.map((item) => {
    const nextItem: BentoLayoutItem = { ...item, x: 0, w: 1, y: cursorY };
    cursorY += Math.max(8, item.h);
    return nextItem;
  });

  const updatedById = new Map(updatedVisible.map((item) => [item.i, item]));
  const hiddenItems = sorted
    .filter((item) => !updatedById.has(item.i))
    .map((item) => {
      const nextItem: BentoLayoutItem = { ...item, x: 0, w: 1, y: cursorY };
      cursorY += Math.max(8, item.h);
      return nextItem;
    });

  return [...updatedVisible, ...hiddenItems];
}

function itemsCollide(a: BentoLayoutItem, b: BentoLayoutItem): boolean {
  if (a.i === b.i) return false;
  if (a.x + a.w <= b.x) return false;
  if (a.x >= b.x + b.w) return false;
  if (a.y + a.h <= b.y) return false;
  if (a.y >= b.y + b.h) return false;
  return true;
}

function findFirstCollision(
  placed: BentoLayoutItem[],
  candidate: BentoLayoutItem,
): BentoLayoutItem | undefined {
  for (const other of placed) {
    if (itemsCollide(candidate, other)) return other;
  }
  return undefined;
}

export function resolveGridPositions(
  items: BentoLayoutItem[],
  cols: number,
  compactMode: BentoCompactMode,
): BentoLayoutItem[] {
  const sorted = sortLayoutItems(items);
  const placed: BentoLayoutItem[] = [];
  let maxY = 0;

  for (const raw of sorted) {
    const w = Math.max(1, Math.min(cols, Math.round(raw.w)));
    const x = Math.max(0, Math.min(cols - w, Math.round(raw.x)));
    const h = Math.max(1, Math.round(raw.h));
    let y = Math.max(0, Math.round(raw.y));

    const candidate: BentoLayoutItem = { ...raw, x, y, w, h };

    if (compactMode === 'vertical') {
      // Bắt đầu từ min(y, maxY) và dồn lên trên giống verticalCompactor của react-grid-layout
      y = Math.min(y, maxY);
      candidate.y = y;

      while (candidate.y > 0) {
        const probe: BentoLayoutItem = { ...candidate, y: candidate.y - 1 };
        if (findFirstCollision(placed, probe)) break;
        candidate.y -= 1;
      }

      // Nếu vẫn còn va chạm (do thẻ phía trên giãn cao hơn sau autoHeight), đẩy xuống dưới vật cản
      let collider = findFirstCollision(placed, candidate);
      while (collider) {
        candidate.y = collider.y + collider.h;
        collider = findFirstCollision(placed, candidate);
      }
    } else {
      // Chế độ tự do (compactMode === 'none'): giữ nguyên y, chỉ tránh đè lên thẻ phía trên
      let collider = findFirstCollision(placed, candidate);
      while (collider) {
        candidate.y = collider.y + collider.h;
        collider = findFirstCollision(placed, candidate);
      }
    }

    placed.push(candidate);
    maxY = Math.max(maxY, candidate.y + candidate.h);
  }

  return sortLayoutItems(placed);
}
