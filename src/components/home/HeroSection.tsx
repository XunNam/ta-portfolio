import React from 'react';
import { ArrowDown, ArrowUpRight, FileText } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { RichTextContent } from '@/components/ui/RichTextContent';
import { Tag } from '@/components/ui/Tag';
import { hasRichTextContent } from '@/payload/utils/richText';
import type { HeroGlobal } from '@/types/portfolio';

export interface HeroSectionProps {
  hero: HeroGlobal;
  githubUrl: string;
}

export function HeroSection({ hero, githubUrl }: HeroSectionProps) {
  const availabilityText = hero.availabilityText?.trim() ?? '';
  const primaryLabel = hero.primaryCtaLabel?.trim() || 'Hồ sơ GitHub';
  const secondaryLabel = hero.secondaryCtaLabel?.trim() || 'Xem CV';
  const tertiaryLabel = hero.tertiaryCtaLabel?.trim() || 'Thông tin liên hệ';

  return (
    <section
      aria-labelledby="hero-headline"
      className="max-w-[1200px] mx-auto px-4 md:px-6 pt-10 md:pt-16 pb-10 md:pb-14"
    >
      <div className="max-w-[880px] space-y-6">
        {availabilityText && (
          <Tag variant={hero.isAvailable !== false ? 'status-dot' : 'status-offline'}>
            {availabilityText}
          </Tag>
        )}

        <div className="space-y-4">
          <h1
            id="hero-headline"
            className="font-display font-bold text-[32px] md:text-[48px] leading-[1.18] md:leading-[1.12] tracking-[-0.025em] text-[var(--text-primary)] whitespace-pre-line"
          >
            Bùi Thế Anh
          </h1>
          <p className="font-display text-xl font-semibold">{hero.headline}</p>
          {hasRichTextContent(hero.subheadline) && (
            <RichTextContent
              content={hero.subheadline}
              className="text-[16px] md:text-[18px] leading-[1.6] text-[var(--text-secondary)] max-w-[68ch]"
            />
          )}
        </div>

        {/* Thứ tự 3 Core CTAs: 1. GitHub -> 2. Xem CV -> 3. Thông tin liên hệ */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          {githubUrl && (
            <Button variant="primary" href={githubUrl} external>
              <span>{primaryLabel}</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Button>
          )}

          <Button variant="secondary" href="/cv">
            <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{secondaryLabel}</span>
          </Button>

          <Button variant="ghost" href="#contact">
            <span>{tertiaryLabel}</span>
            <ArrowDown className="w-4 h-4 shrink-0" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </section>
  );
}
