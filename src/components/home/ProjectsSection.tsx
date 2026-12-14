import React from 'react';
import { FolderOpen } from 'lucide-react';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { BentoCard } from '@/components/ui/BentoCard';
import { Button } from '@/components/ui/Button';
import { CardReveal } from '@/components/ui/MotionPrimitives';
import type { Project } from '@/types/portfolio';

export interface ProjectsSectionProps {
  projects: Project[];
  sectionIndex?: string;
}

export function ProjectsSection({
  projects,
  sectionIndex = '03',
}: ProjectsSectionProps) {
  const hasProjects = Array.isArray(projects) && projects.length > 0;

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="max-w-[1200px] mx-auto px-4 md:px-6 pb-10 md:pb-16 scroll-mt-24"
    >
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-[var(--text-muted)]">
            {sectionIndex} // DỰ ÁN TIÊU BIỂU
          </p>
          <h2
            id="projects-heading"
            className="mt-1 font-display font-bold text-[24px] md:text-[30px] leading-[1.25] tracking-[-0.02em] text-[var(--text-primary)]"
          >
            Dự án tiêu biểu
          </h2>
        </div>
        {hasProjects && (
          <span className="font-mono text-[12px] text-[var(--text-muted)]">
            {projects.length} dự án đã xuất bản
          </span>
        )}
      </div>

      {hasProjects ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map((project, index) => (
            <CardReveal
              key={project.id || project.slug}
              delay={(index % 2) * 0.06}
              className="h-full"
              innerClassName="h-full"
            >
              <ProjectCard project={project} index={index} />
            </CardReveal>
          ))}
        </div>
      ) : (
        <CardReveal>
          <BentoCard
            headerLeft="TRẠNG THÁI · CHƯA CÓ DỰ ÁN"
            headerRight="EMPTY"
            accentDotColor="neutral"
          >
            <div className="py-8 px-2 flex flex-col items-center text-center space-y-3">
              <div className="w-11 h-11 rounded-[10px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] flex items-center justify-center text-[var(--text-secondary)]">
                <FolderOpen className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1 max-w-[46ch]">
                <h3 className="font-display font-semibold text-[18px] text-[var(--text-primary)]">
                  Chưa có dự án nào được xuất bản
                </h3>
                <p className="text-[14px] leading-relaxed text-[var(--text-secondary)]">
                  Các dự án đang được cập nhật hoặc ở trạng thái bản nháp trong hệ thống CMS. Bạn có thể xem hồ sơ CV hoặc liên hệ trực tiếp để trao đổi thêm.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                <Button variant="secondary" href="/cv">
                  Xem CV
                </Button>
                <Button variant="ghost" href="#contact">
                  Thông tin liên hệ
                </Button>
              </div>
            </div>
          </BentoCard>
        </CardReveal>
      )}
    </section>
  );
}
