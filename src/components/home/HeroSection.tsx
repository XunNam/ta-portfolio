import React from 'react';
import { ArrowDown, ArrowUpRight, FileText } from 'lucide-react';
import { BentoCard } from '@/components/ui/BentoCard';
import { Button } from '@/components/ui/Button';
import { RichTextContent } from '@/components/ui/RichTextContent';
import { Tag } from '@/components/ui/Tag';
import { hasRichTextContent } from '@/payload/utils/richText';
import type { HeroGlobal } from '@/types/portfolio';
import { HeroAvatar } from './HeroAvatar';

export interface HeroSectionProps {
  hero: HeroGlobal;
  githubUrl: string;
}

export function HeroSection({ hero, githubUrl }: HeroSectionProps) {
  const hasAvatar = Boolean(hero.avatar?.url);
  const hasPersonalNote = hasRichTextContent(hero.personalNote);
  const hasProfileCard = hasAvatar || hasPersonalNote;

  const availabilityText = hero.availabilityText?.trim() ?? '';
  const primaryLabel = hero.primaryCtaLabel?.trim() || 'Hồ sơ GitHub';
  const secondaryLabel = hero.secondaryCtaLabel?.trim() || 'Xem CV';
  const tertiaryLabel = hero.tertiaryCtaLabel?.trim() || 'Thông tin liên hệ';
  const noteTitle = hero.personalNoteTitle?.trim() || 'Đôi lời gửi người đọc';

  return (
    <section
      aria-labelledby="hero-headline"
      className="max-w-[1200px] mx-auto px-4 md:px-6 pt-10 md:pt-16 pb-10 md:pb-16"
    >
      <div
        className={
          hasProfileCard
            ? 'grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start'
            : 'max-w-[820px]'
        }
      >
        {/* Cột trái: Định vị & Core CTAs */}
        <div className={hasProfileCard ? 'lg:col-span-7 space-y-6' : 'space-y-6'}>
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
              {hero.headline}
            </h1>
            {hasRichTextContent(hero.subheadline) && (
              <RichTextContent
                content={hero.subheadline}
                className="text-[16px] md:text-[18px] leading-[1.6] text-[var(--text-secondary)] max-w-[65ch]"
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

        {/* Cột phải: Ảnh đại diện & Lời nhắn cá nhân (tự ẩn hoàn toàn nếu cả hai trống) */}
        {hasProfileCard && (
          <div className="lg:col-span-5">
            <BentoCard
              headerLeft="HỒ SƠ · GÓC CÁ NHÂN"
              headerRight="00"
              accentDotColor="secondary"
              className="hover:border-[var(--border-strong)]"
              bodyClassName="gap-4"
            >
              {hasAvatar && hero.avatar && <HeroAvatar avatar={hero.avatar} />}

              {hasPersonalNote && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-mono text-[12px] font-medium tracking-[0.02em] text-[var(--text-secondary)] uppercase">
                      {noteTitle}
                    </h2>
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
          </div>
        )}
      </div>
    </section>
  );
}
