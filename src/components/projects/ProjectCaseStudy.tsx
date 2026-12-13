import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronRight, Code2, Sparkles } from 'lucide-react';
import { BentoCard } from '@/components/ui/BentoCard';
import { Button } from '@/components/ui/Button';
import { RichTextContent } from '@/components/ui/RichTextContent';
import { Tag } from '@/components/ui/Tag';
import { hasRichTextContent } from '@/payload/utils/richText';
import type { Project } from '@/types/portfolio';
import { ProjectThumbnail } from './ProjectThumbnail';

export interface ProjectCaseStudyProps {
  project: Project;
  prevProject: Project | null;
  nextProject: Project | null;
}

export function ProjectCaseStudy({
  project,
  prevProject,
  nextProject,
}: ProjectCaseStudyProps) {
  const liveUrl = project.liveUrl?.trim() ?? '';
  const githubUrl = project.githubUrl?.trim() ?? '';
  const hasAiWorkflowNote = hasRichTextContent(project.aiWorkflowNote);
  const gallery = Array.isArray(project.gallery)
    ? project.gallery.filter((item) => Boolean(item?.image?.url))
    : [];
  const techStack = Array.isArray(project.techStack) ? project.techStack : [];
  const aiTools = Array.isArray(project.aiTools) ? project.aiTools : [];

  return (
    <article className="max-w-[1200px] mx-auto px-4 md:px-6 pt-8 md:pt-12 pb-16 space-y-8 md:space-y-10">
      {/* 1. Header & Breadcrumb */}
      <header className="space-y-5">
        <nav
          aria-label="Đường dẫn điều hướng"
          className="flex flex-wrap items-center gap-1.5 font-mono text-[12px] text-[var(--text-muted)]"
        >
          <Link
            href="/"
            className="hover:text-[var(--text-primary)] transition-colors"
          >
            Trang chủ
          </Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <Link
            href="/#projects"
            className="hover:text-[var(--text-primary)] transition-colors"
          >
            Dự án
          </Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="text-[var(--text-primary)] font-medium truncate max-w-[260px] sm:max-w-none">
            {project.title}
          </span>
        </nav>

        <div className="flex flex-wrap items-center gap-2">
          {project.featured && (
            <span className="px-2.5 py-1 rounded-[6px] bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] font-mono text-[11px] font-medium uppercase tracking-[0.04em]">
              Dự án nổi bật
            </span>
          )}
          {project.role && <Tag variant="neutral">{project.role}</Tag>}
          {project.year && <Tag variant="neutral">{project.year}</Tag>}
        </div>

        <div className="space-y-3 max-w-[78ch]">
          <h1 className="font-display font-bold text-[30px] md:text-[44px] leading-[1.15] tracking-[-0.025em] text-[var(--text-primary)]">
            {project.title}
          </h1>
          {hasRichTextContent(project.summary) && (
            <RichTextContent
              content={project.summary}
              className="text-[16px] md:text-[18px] leading-[1.6] text-[var(--text-secondary)]"
            />
          )}
        </div>

        {(liveUrl || githubUrl) && (
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {liveUrl && (
              <Button variant="primary" href={liveUrl} external>
                <span>Xem bản thử nghiệm</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Button>
            )}
            {githubUrl && (
              <Button variant="secondary" href={githubUrl} external>
                <Code2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Mã nguồn GitHub</span>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </Button>
            )}
          </div>
        )}
      </header>

      {/* 2. Hero Media trong khung OS Window */}
      <BentoCard
        headerLeft="XEM TRƯỚC · GIAO DIỆN DỰ ÁN"
        headerRight={project.year || 'CASE STUDY'}
        accentDotColor="primary"
        bodyClassName="p-3 md:p-4"
      >
        <ProjectThumbnail
          image={project.coverImage}
          title={project.title}
          year={project.year}
          aspectRatio="16/9"
          priority
          sizes="(max-width: 1024px) 100vw, 1152px"
        />
      </BentoCard>

      {/* 3. Nội dung Case Study 2 cột (8 + 4 Desktop / 1 cột Mobile) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Cột chính (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          <BentoCard
            headerLeft="01 // BÀI TOÁN & BỐI CẢNH"
            headerRight="PROBLEM"
            accentDotColor="neutral"
          >
            <RichTextContent
              content={project.problem}
              className="text-[15px] md:text-[16px] leading-[1.7] text-[var(--text-primary)]"
            />
          </BentoCard>

          <BentoCard
            headerLeft="02 // GIẢI PHÁP & KIẾN TRÚC"
            headerRight="SOLUTION"
            accentDotColor="primary"
          >
            <RichTextContent
              content={project.solution}
              className="text-[15px] md:text-[16px] leading-[1.7] text-[var(--text-primary)]"
            />
          </BentoCard>

          {hasAiWorkflowNote && (
            <BentoCard
              headerLeft="03 // QUY TRÌNH KẾT HỢP AI"
              headerRight="AI WORKFLOW"
              accentDotColor="secondary"
            >
              <div className="flex items-start gap-3">
                <Sparkles
                  className="w-5 h-5 text-[var(--accent-secondary)] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <RichTextContent
                  content={project.aiWorkflowNote}
                  className="flex-1 min-w-0 text-[15px] md:text-[16px] leading-[1.7] text-[var(--text-primary)]"
                />
              </div>
            </BentoCard>
          )}

          {gallery.length > 0 && (
            <section aria-labelledby="gallery-heading" className="space-y-4 pt-2">
              <div className="flex items-baseline justify-between gap-2">
                <h2
                  id="gallery-heading"
                  className="font-display font-bold text-[20px] md:text-[24px] text-[var(--text-primary)]"
                >
                  Thư viện hình ảnh
                </h2>
                <span className="font-mono text-[12px] text-[var(--text-muted)]">
                  {gallery.length} ảnh
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {gallery.map((item, idx) => (
                  <BentoCard
                    key={`${item.image.id}-${idx}`}
                    headerLeft={`ẢNH ${String(idx + 1).padStart(2, '0')}`}
                    accentDotColor="neutral"
                    bodyClassName="p-3 md:p-4 gap-3"
                  >
                    <ProjectThumbnail
                      image={item.image}
                      title={item.caption || `${project.title} — Hình ${idx + 1}`}
                      aspectRatio="16/10"
                      sizes="(max-width: 1024px) 100vw, 760px"
                    />
                    {item.caption && (
                      <p className="font-mono text-[12px] text-[var(--text-secondary)] px-1">
                        {item.caption}
                      </p>
                    )}
                  </BentoCard>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Sticky Sidebar (4 cols) */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
          <BentoCard
            headerLeft="THÔNG SỐ DỰ ÁN"
            headerRight="SPEC"
            accentDotColor="secondary"
            bodyClassName="gap-5"
          >
            <dl className="grid grid-cols-2 lg:grid-cols-1 gap-4 pb-4 border-b border-[var(--border-hairline)]">
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-[0.04em] text-[var(--text-muted)]">
                  Vai trò
                </dt>
                <dd className="mt-1 font-display font-semibold text-[15px] text-[var(--text-primary)]">
                  {project.role || '—'}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-[0.04em] text-[var(--text-muted)]">
                  Năm thực hiện
                </dt>
                <dd className="mt-1 font-mono font-medium text-[15px] text-[var(--text-primary)]">
                  {project.year || '—'}
                </dd>
              </div>
            </dl>

            {techStack.length > 0 && (
              <div className="space-y-2">
                <h2 className="font-mono text-[11px] uppercase tracking-[0.04em] text-[var(--text-secondary)]">
                  Công nghệ sử dụng
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {techStack.map((tech) => (
                    <Tag key={tech} variant="neutral">
                      {tech}
                    </Tag>
                  ))}
                </div>
              </div>
            )}

            {aiTools.length > 0 && (
              <div className="space-y-2 pt-3 border-t border-[var(--border-hairline)]">
                <h2 className="font-mono text-[11px] uppercase tracking-[0.04em] text-[var(--accent-secondary)]">
                  Công cụ AI hỗ trợ
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {aiTools.map((tool) => (
                    <Tag key={tool} variant="accent-ai">
                      {tool}
                    </Tag>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-3 border-t border-[var(--border-hairline)]">
              <Button variant="ghost" href="/#projects" className="w-full justify-start px-2">
                <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Quay lại danh sách dự án</span>
              </Button>
            </div>
          </BentoCard>
        </aside>
      </div>

      {/* 4. Điều hướng Dự án trước / tiếp theo */}
      {(prevProject || nextProject) && (
        <nav
          aria-label="Điều hướng giữa các dự án"
          className="pt-6 border-t border-[var(--border-hairline)] grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {prevProject ? (
            <Link
              href={`/projects/${encodeURIComponent(prevProject.slug)}`}
              className="group bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[12px] p-5 hover:border-[var(--border-strong)] transition-colors flex flex-col gap-1.5"
            >
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.04em] text-[var(--text-muted)]">
                <ArrowLeft
                  className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform"
                  aria-hidden="true"
                />
                <span>Dự án trước</span>
              </span>
              <span className="font-display font-semibold text-[16px] md:text-[18px] text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                {prevProject.title}
              </span>
            </Link>
          ) : (
            <div className="hidden md:block" />
          )}

          {nextProject && (
            <Link
              href={`/projects/${encodeURIComponent(nextProject.slug)}`}
              className="group bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[12px] p-5 hover:border-[var(--border-strong)] transition-colors flex flex-col items-start md:items-end text-left md:text-right gap-1.5"
            >
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.04em] text-[var(--text-muted)]">
                <span>Dự án tiếp theo</span>
                <ArrowRight
                  className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform"
                  aria-hidden="true"
                />
              </span>
              <span className="font-display font-semibold text-[16px] md:text-[18px] text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                {nextProject.title}
              </span>
            </Link>
          )}
        </nav>
      )}
    </article>
  );
}
