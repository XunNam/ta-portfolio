import React from 'react';
import { BentoCard } from '@/components/ui/BentoCard';
import { RichTextContent } from '@/components/ui/RichTextContent';
import { Tag } from '@/components/ui/Tag';
import { hasRichTextContent } from '@/payload/utils/richText';
import type { HeroGlobal, SiteSettingsGlobal } from '@/types/portfolio';
import { ContactCard } from './ContactCard';
import { HeroAvatar } from './HeroAvatar';
import { SpotifyWidget } from './SpotifyWidget';

export interface BentoOverviewProps {
  siteSettings: SiteSettingsGlobal;
  hero?: HeroGlobal;
}

export function BentoOverview({ siteSettings, hero }: BentoOverviewProps) {
  const workflowSteps = Array.isArray(siteSettings.aiWorkflowSteps)
    ? siteSettings.aiWorkflowSteps
    : [];
  const coreTechStack = Array.isArray(siteSettings.coreTechStack)
    ? siteSettings.coreTechStack
    : [];
  const aiToolchain = Array.isArray(siteSettings.aiToolchain)
    ? siteSettings.aiToolchain
    : [];
  const hasSpotify = Boolean(siteSettings.spotifyBadgeId?.trim());

  const hasAvatar = Boolean(hero?.avatar?.url);
  const hasPersonalNote = hasRichTextContent(hero?.personalNote);
  const hasProfileCard = hasAvatar || hasPersonalNote;
  const noteTitle = hero?.personalNoteTitle?.trim() || 'Đôi lời gửi người đọc';

  return (
    <section
      id="about"
      aria-labelledby="bento-section-title"
      className="max-w-[1200px] mx-auto px-4 md:px-6 pb-10 md:pb-16 scroll-mt-24"
    >
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-[var(--text-muted)]">
            01 // GIỚI THIỆU &amp; HỆ THỐNG LÀM VIỆC
          </p>
          <h2
            id="bento-section-title"
            className="mt-1 font-display font-bold text-[24px] md:text-[30px] leading-[1.25] tracking-[-0.02em] text-[var(--text-primary)]"
          >
            {siteSettings.roleTitle || 'Kỹ sư Phần mềm · Frontend & Quy trình AI'}
          </h2>
        </div>
      </div>

      <div className="space-y-4">
        {/* Hàng 1: Ảnh đại diện & Ghi chú cá nhân (trái, đầu tiên trên mobile) + Giới thiệu & Quy trình AI (phải) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {hasProfileCard && hero && (
            <BentoCard
              headerLeft="HỒ SƠ · GÓC CÁ NHÂN"
              headerRight="00"
              accentDotColor="secondary"
              className="lg:col-span-5 self-start hover:border-[var(--border-strong)]"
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
          )}

          <BentoCard
            headerLeft="GIỚI THIỆU · QUY TRÌNH AI"
            headerRight="01"
            accentDotColor="primary"
            className={`${
              hasProfileCard ? 'lg:col-span-7' : 'lg:col-span-12'
            } hover:border-[var(--border-strong)]`}
            bodyClassName="gap-5"
          >
            <div className="space-y-2">
              <h3 className="font-display font-semibold text-[18px] md:text-[20px] leading-[1.3] text-[var(--text-primary)]">
                {siteSettings.aboutTitle || 'Quy trình Frontend kết hợp AI'}
              </h3>
              {hasRichTextContent(siteSettings.aboutSummary) && (
                <RichTextContent
                  content={siteSettings.aboutSummary}
                  className="text-[15px] leading-[1.6] text-[var(--text-secondary)]"
                />
              )}
            </div>

            {workflowSteps.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                {workflowSteps.map((step, index) => (
                  <div
                    key={`workflow-step-${index}`}
                    className="p-3.5 rounded-[10px] bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] space-y-1.5"
                  >
                    {hasRichTextContent(step.stepIndex) ? (
                      <RichTextContent
                        content={step.stepIndex}
                        className="font-mono text-[11px] font-medium tracking-[0.04em] text-[var(--accent-primary)]"
                      />
                    ) : (
                      <span className="inline-block font-mono text-[11px] font-medium tracking-[0.04em] text-[var(--accent-primary)]">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    )}
                    {hasRichTextContent(step.title) && (
                      <RichTextContent
                        content={step.title}
                        className="font-display font-semibold text-[14px] leading-snug text-[var(--text-primary)]"
                      />
                    )}
                    <RichTextContent
                      content={step.description}
                      className="text-[13px] leading-[1.55] text-[var(--text-secondary)]"
                    />
                  </div>
                ))}
              </div>
            )}
          </BentoCard>
        </div>

        {/* Hàng 2: Spotify + Thẻ nhỏ Công nghệ & Bộ công cụ (trái) | Thông tin liên hệ (phải) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-6 flex flex-col gap-4">
            {hasSpotify && <SpotifyWidget badgeId={siteSettings.spotifyBadgeId} />}

            <BentoCard
              headerLeft="CÔNG NGHỆ · BỘ CÔNG CỤ"
              headerRight="STACK"
              accentDotColor="secondary"
              className="hover:border-[var(--border-strong)]"
              bodyClassName="gap-3.5 py-4"
            >
              {coreTechStack.length > 0 && (
                <div className="space-y-1.5">
                  <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-[var(--text-secondary)]">
                    Công nghệ cốt lõi
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {coreTechStack.map((tech) => (
                      <Tag key={tech} variant="neutral">
                        {tech}
                      </Tag>
                    ))}
                  </div>
                </div>
              )}

              {aiToolchain.length > 0 && (
                <div className="space-y-1.5 pt-2.5 border-t border-[var(--border-hairline)]">
                  <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-[var(--accent-secondary)]">
                    Bộ công cụ AI
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {aiToolchain.map((tool) => (
                      <Tag key={tool} variant="accent-ai">
                        {tool}
                      </Tag>
                    ))}
                  </div>
                </div>
              )}

              {coreTechStack.length === 0 && aiToolchain.length === 0 && (
                <p className="text-[13px] text-[var(--text-muted)]">
                  Chưa cấu hình danh sách công nghệ trong CMS.
                </p>
              )}
            </BentoCard>
          </div>

          <div className="lg:col-span-6 flex">
            <ContactCard
              email={siteSettings.contactEmail}
              locationText={siteSettings.locationText}
              availabilityNote={siteSettings.availabilityNote}
              socialLinks={siteSettings.socialLinks}
              className="w-full"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
