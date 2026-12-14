import React from 'react';
import { normalizeBentoLayout } from '@/lib/bento-layout';
import { hasRichTextContent } from '@/payload/utils/richText';
import type { BentoCardId, HeroGlobal, SiteSettingsGlobal } from '@/types/portfolio';
import { ContactCard } from './ContactCard';
import { SpotifyWidget } from './SpotifyWidget';
import { AiWorkflowBentoCard } from './bento/AiWorkflowBentoCard';
import { BentoGridStatic } from './bento/BentoGridStatic';
import { BentoGridShell } from './bento/BentoGridShell';
import { ProfileBentoCard } from './bento/ProfileBentoCard';
import { TechStackBentoCard } from './bento/TechStackBentoCard';

export interface BentoOverviewProps {
  siteSettings: SiteSettingsGlobal;
  hero?: HeroGlobal;
  canEditLayout?: boolean;
}

export function BentoOverview({
  siteSettings,
  hero,
  canEditLayout = false,
}: BentoOverviewProps) {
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
  const hasProfileCard = Boolean(hero && (hasAvatar || hasPersonalNote));

  const layoutConfig = normalizeBentoLayout(siteSettings.bentoLayout);

  const cards: Partial<Record<BentoCardId, React.ReactNode>> = {
    profile: hasProfileCard && hero ? <ProfileBentoCard hero={hero} /> : null,
    'ai-workflow': (
      <AiWorkflowBentoCard
        aboutTitle={siteSettings.aboutTitle}
        aboutSummary={siteSettings.aboutSummary}
        workflowSteps={workflowSteps}
      />
    ),
    spotify: hasSpotify ? <SpotifyWidget badgeId={siteSettings.spotifyBadgeId} /> : null,
    'tech-stack': (
      <TechStackBentoCard
        coreTechStack={coreTechStack}
        aiToolchain={aiToolchain}
      />
    ),
    contact: (
      <ContactCard
        email={siteSettings.contactEmail}
        locationText={siteSettings.locationText}
        availabilityNote={siteSettings.availabilityNote}
        socialLinks={siteSettings.socialLinks}
        className="w-full"
      />
    ),
  };

  const sectionHeader = (
    <div>
      <p className="font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-[var(--text-muted)]">
        01 // GIỚI THIỆU &amp; HỆ THỐNG LÀM VIỆC
      </p>
      <h2 id="bento-section-title" className="mt-1 font-display font-bold text-[24px] md:text-[30px] leading-[1.25] tracking-[-0.02em] text-[var(--text-primary)]">
        {siteSettings.roleTitle || "Kỹ sư Phần mềm · Frontend & Quy trình AI"}
      </h2>
    </div>
  );

  return (
    <section
      id="about"
      aria-labelledby="bento-section-title"
      className="max-w-[1200px] mx-auto px-4 md:px-6 pb-10 md:pb-16 scroll-mt-24"
    >
      {canEditLayout ? (
        <BentoGridShell initialLayout={layoutConfig} cards={cards} canEditLayout sectionHeader={sectionHeader} />
      ) : (
        <>
          <div className="mb-6">{sectionHeader}</div>
          <BentoGridStatic layoutConfig={layoutConfig} cards={cards} />
        </>
      )}
    </section>
  );
}
