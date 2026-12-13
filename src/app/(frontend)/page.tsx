import React from 'react';
import { BentoOverview } from '@/components/home/BentoOverview';
import { HeroSection } from '@/components/home/HeroSection';
import { TimelineSection } from '@/components/home/TimelineSection';
import { BentoCard } from '@/components/ui/BentoCard';
import {
  getHeroData,
  getPublishedExperiences,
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
  const [heroData, siteSettingsData, experiences] = await Promise.all([
    getHeroData(),
    getSiteSettings(),
    getPublishedExperiences(),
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

      {/* Mỏ neo Section Dự án (sẽ hoàn thiện đầy đủ ở Phase 04) */}
      <section
        id="projects"
        aria-labelledby="projects-preview-heading"
        className="max-w-[1200px] mx-auto px-4 md:px-6 pb-8 scroll-mt-24"
      >
        <BentoCard
          headerLeft={`${projectSectionIndex} // DỰ ÁN TIÊU BIỂU`}
          headerRight="PHASE 04"
          accentDotColor="primary"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2
                id="projects-preview-heading"
                className="font-display font-semibold text-[18px] text-[var(--text-primary)]"
              >
                Không gian Dự án &amp; Case Study
              </h2>
              <p className="mt-1 text-[14px] text-[var(--text-secondary)]">
                Danh sách dự án nổi bật và trang chi tiết Case Study sẽ được kết nối hoàn chỉnh ở giai đoạn tiếp theo (Phase 04).
              </p>
            </div>
            <span className="font-mono text-[12px] text-[var(--text-muted)] shrink-0">
              Sắp ra mắt
            </span>
          </div>
        </BentoCard>
      </section>
    </div>
  );
}
