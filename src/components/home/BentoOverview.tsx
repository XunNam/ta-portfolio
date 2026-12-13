import React from 'react';
import { BentoCard } from '@/components/ui/BentoCard';
import { RichTextContent } from '@/components/ui/RichTextContent';
import { Tag } from '@/components/ui/Tag';
import { hasRichTextContent } from '@/payload/utils/richText';
import type { SiteSettingsGlobal } from '@/types/portfolio';
import { ContactCard } from './ContactCard';
import { SpotifyWidget } from './SpotifyWidget';

export interface BentoOverviewProps {
  siteSettings: SiteSettingsGlobal;
}

export function BentoOverview({ siteSettings }: BentoOverviewProps) {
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

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Module 1: About & AI Workflow */}
        <BentoCard
          headerLeft="GIỚI THIỆU · QUY TRÌNH AI"
          headerRight="01"
          accentDotColor="primary"
          className="md:col-span-7 hover:border-[var(--border-strong)]"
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
                  key={`${step.stepIndex || index}-${step.title}`}
                  className="p-3.5 rounded-[10px] bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] space-y-1.5"
                >
                  <span className="inline-block font-mono text-[11px] font-medium tracking-[0.04em] text-[var(--accent-primary)]">
                    {step.stepIndex || `0${index + 1}`}
                  </span>
                  <h4 className="font-display font-semibold text-[14px] leading-snug text-[var(--text-primary)]">
                    {step.title}
                  </h4>
                  <RichTextContent
                    content={step.description}
                    className="text-[13px] leading-[1.55] text-[var(--text-secondary)]"
                  />
                </div>
              ))}
            </div>
          )}
        </BentoCard>

        {/* Module 2: Tech Stack & AI Toolchain */}
        <BentoCard
          headerLeft="CÔNG NGHỆ · BỘ CÔNG CỤ"
          headerRight="STACK"
          accentDotColor="secondary"
          className="md:col-span-5 hover:border-[var(--border-strong)]"
          bodyClassName="gap-5 justify-between"
        >
          <div className="space-y-4">
            {coreTechStack.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-mono text-[12px] font-medium uppercase tracking-[0.04em] text-[var(--text-secondary)]">
                  Công nghệ cốt lõi
                </h3>
                <div className="flex flex-wrap gap-2">
                  {coreTechStack.map((tech) => (
                    <Tag key={tech} variant="neutral">
                      {tech}
                    </Tag>
                  ))}
                </div>
              </div>
            )}

            {aiToolchain.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-[var(--border-hairline)]">
                <h3 className="font-mono text-[12px] font-medium uppercase tracking-[0.04em] text-[var(--accent-secondary)]">
                  Bộ công cụ AI
                </h3>
                <div className="flex flex-wrap gap-2">
                  {aiToolchain.map((tool) => (
                    <Tag key={tool} variant="accent-ai">
                      {tool}
                    </Tag>
                  ))}
                </div>
              </div>
            )}

            {coreTechStack.length === 0 && aiToolchain.length === 0 && (
              <p className="text-[14px] text-[var(--text-muted)]">
                Chưa cấu hình danh sách công nghệ trong CMS.
              </p>
            )}
          </div>

          <p className="font-mono text-[11px] text-[var(--text-muted)] pt-2 border-t border-[var(--border-hairline)]">
            Thiết kế Design Tokens → Triển khai Next.js &amp; Payload CMS
          </p>
        </BentoCard>

        {/* Module 3: Spotify Stats Widget (tự ẩn nếu để trống spotifyBadgeId) */}
        {hasSpotify && (
          <div className="md:col-span-6 flex">
            <SpotifyWidget badgeId={siteSettings.spotifyBadgeId} />
          </div>
        )}

        {/* Module 4: Contact Card (không Form) */}
        <div className={hasSpotify ? 'md:col-span-6 flex' : 'md:col-span-12 flex'}>
          <ContactCard
            email={siteSettings.contactEmail}
            locationText={siteSettings.locationText}
            availabilityNote={siteSettings.availabilityNote}
            socialLinks={siteSettings.socialLinks}
            className="w-full"
          />
        </div>
      </div>
    </section>
  );
}
