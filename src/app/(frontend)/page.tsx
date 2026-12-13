import React from 'react';
import { BentoOverview } from '@/components/home/BentoOverview';
import { HeroSection } from '@/components/home/HeroSection';
import { ProjectsSection } from '@/components/home/ProjectsSection';
import { TimelineSection } from '@/components/home/TimelineSection';
import {
  getHeroData,
  getPublishedExperiences,
  getPublishedProjects,
  getSiteSettings,
} from '@/lib/cms';
import type { HeroGlobal, SiteSettingsGlobal } from '@/types/portfolio';

export const dynamic = 'force-dynamic';

const FALLBACK_HERO: HeroGlobal = {
  availabilityText: 'Sẵn sàng thực tập · Frontend & Kỹ thuật Ứng dụng AI',
  headline:
    'Kỹ sư Phần mềm kiến tạo sản phẩm web xúc giác với tốc độ tăng cường bởi AI.',
  subheadline:
    'Kết hợp tư duy Design Engineering (Next.js, Tailwind CSS, Framer Motion) cùng quy trình AI để biến ý tưởng thành giao diện hoàn chỉnh, mượt mà và chuẩn xác.',
  primaryCtaLabel: 'Hồ sơ GitHub',
  secondaryCtaLabel: 'Xem CV',
  tertiaryCtaLabel: 'Thông tin liên hệ',
  avatar: null,
};

const FALLBACK_SITE_SETTINGS: SiteSettingsGlobal = {
  brandName: 'T.Anh // Dev',
  roleTitle: 'Software Engineer · AI-Augmented Frontend',
  aboutTitle: 'Quy trình Frontend kết hợp AI',
  aboutSummary:
    'Không chỉ viết code thuần túy, mình thiết kế hệ thống UI chuẩn Design Tokens và điều phối các AI coding/design agents để rút ngắn thời gian từ ý tưởng đến sản phẩm thật.',
  aiWorkflowSteps: [],
  coreTechStack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Payload CMS'],
  aiToolchain: ['Codex', 'OpenArtifact', 'Figma Bridge'],
  spotifyBadgeId: 'c15237fc5206d23f570839d492859976a55763bb',
  contactEmail: 'bui.theanh@outlook.com',
  locationText: 'TP.HCM · Trực tiếp / Từ xa',
  availabilityNote:
    'Sẵn sàng trao đổi về cơ hội thực tập Frontend / Software Engineer hoặc dự án sản phẩm web.',
  socialLinks: [
    {
      platform: 'github',
      label: 'GitHub',
      url: 'https://github.com/XunNam',
    },
  ],
  seoDefaultDescription:
    'Portfolio cá nhân của Bùi Thế Anh (T.Anh // Dev) — Kỹ sư Phần mềm & Lập trình Frontend Ứng dụng AI.',
};

export default async function HomePage() {
  const [heroData, siteSettingsData, experiences, projects] = await Promise.all([
    getHeroData(),
    getSiteSettings(),
    getPublishedExperiences(),
    getPublishedProjects(),
  ]);

  const hero = heroData ?? FALLBACK_HERO;
  const siteSettings = siteSettingsData ?? FALLBACK_SITE_SETTINGS;
  const githubUrl =
    siteSettings.socialLinks?.find((item) => item.platform === 'github')?.url?.trim() ||
    'https://github.com/XunNam';

  const projectSectionIndex = experiences.length > 0 ? '03' : '02';

  return (
    <div className="pb-12">
      <HeroSection hero={hero} githubUrl={githubUrl} />

      <BentoOverview siteSettings={siteSettings} />

      <TimelineSection experiences={experiences} />

      <ProjectsSection
        projects={projects}
        sectionIndex={projectSectionIndex}
      />
    </div>
  );
}
