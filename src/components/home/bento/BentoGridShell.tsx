'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { LayoutGrid } from 'lucide-react';
import { normalizeBentoLayout } from '@/lib/bento-layout';
import type { BentoCardId, BentoLayoutConfig } from '@/types/portfolio';
import { BentoGridStatic } from './BentoGridStatic';

const BentoGridEditor = dynamic(
  () => import('./BentoGridEditor').then((mod) => mod.BentoGridEditor),
  {
    ssr: false,
    loading: () => (
      <div className="p-8 rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-center font-mono text-[13px] text-[var(--text-secondary)]">
        Đang tải trình chỉnh sửa bố cục kéo-thả...
      </div>
    ),
  },
);

export interface BentoGridShellProps {
  sectionHeader: React.ReactNode;
  initialLayout: BentoLayoutConfig;
  cards: Partial<Record<BentoCardId, React.ReactNode>>;
  canEditLayout?: boolean;
}

export function BentoGridShell({
  sectionHeader,
  initialLayout,
  cards,
  canEditLayout = false,
}: BentoGridShellProps) {
  const [savedLayout, setSavedLayout] = useState<BentoLayoutConfig>(() =>
    normalizeBentoLayout(initialLayout),
  );
  const [isEditing, setIsEditing] = useState(false);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        {sectionHeader}

        {canEditLayout && !isEditing && (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="min-h-[38px] px-3.5 py-2 rounded-[8px] bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] tactile-shadow font-mono text-[12px] font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Chỉnh sửa bố cục Bento</span>
          </button>
        )}
      </div>

      {isEditing && canEditLayout ? (
        <BentoGridEditor
          layoutConfig={savedLayout}
          cards={cards}
          onSaved={(nextConfig) => {
            setSavedLayout(nextConfig);
            setIsEditing(false);
          }}
          onCancel={() => setIsEditing(false)}
        />
      ) : (
        <BentoGridStatic layoutConfig={savedLayout} cards={cards} />
      )}
    </>
  );
}
