import React from 'react';
import { BentoCard } from '@/components/ui/BentoCard';
import { RichTextContent } from '@/components/ui/RichTextContent';
import { hasRichTextContent } from '@/payload/utils/richText';
import type { HeroGlobal } from '@/types/portfolio';
import { HeroAvatar } from '../HeroAvatar';

export interface ProfileBentoCardProps {
  hero: HeroGlobal;
  className?: string;
}

export function ProfileBentoCard({ hero, className = '' }: ProfileBentoCardProps) {
  const hasAvatar = Boolean(hero.avatar?.url);
  const hasPersonalNote = hasRichTextContent(hero.personalNote);

  if (!hasAvatar && !hasPersonalNote) return null;

  const noteTitle = hero.personalNoteTitle?.trim() || 'Đôi lời gửi người đọc';

  return (
    <BentoCard
      headerLeft="HỒ SƠ · GÓC CÁ NHÂN"
      headerRight="00"
      accentDotColor="secondary"
      className={`hover:border-[var(--border-strong)] ${className}`.trim()}
      bodyClassName="gap-4"
    >
      {hasAvatar && hero.avatar && <HeroAvatar avatar={hero.avatar} />}

      {hasPersonalNote && (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-mono text-[12px] font-medium tracking-[0.02em] text-[var(--text-secondary)] uppercase">
              {noteTitle}
            </h3>
            <span className="font-mono text-[11px] text-[var(--accent-secondary)]">
              Ghi chú
            </span>
          </div>
          <RichTextContent
            content={hero.personalNote}
            className="text-[15px] leading-[1.65] text-[var(--text-primary)]"
          />
        </div>
      )}
    </BentoCard>
  );
}
