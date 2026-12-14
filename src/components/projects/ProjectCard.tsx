import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Tag } from '@/components/ui/Tag';
import { richTextToPlainText } from '@/payload/utils/richText';
import type { Project } from '@/types/portfolio';
import { ProjectThumbnail } from './ProjectThumbnail';

export interface ProjectCardProps {
  project: Project;
  index: number;
}

type CombinedTag = {
  label: string;
  variant: 'neutral' | 'accent-ai';
};

const MAX_VISIBLE_TAGS = 4;

export function ProjectCard({ project, index }: ProjectCardProps) {
  const indexLabel = String(index + 1).padStart(2, '0');

  const combinedTags: CombinedTag[] = [
    ...(project.techStack ?? []).map((label) => ({
      label,
      variant: 'neutral' as const,
    })),
    ...(project.aiTools ?? []).map((label) => ({
      label,
      variant: 'accent-ai' as const,
    })),
  ];

  const visibleTags = combinedTags.slice(0, MAX_VISIBLE_TAGS);
  const overflowCount = Math.max(0, combinedTags.length - MAX_VISIBLE_TAGS);

  return (
    <Link
      prefetch={false}
      href={`/projects/${encodeURIComponent(project.slug)}`}
      className="group h-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[12px] overflow-hidden flex flex-col hover:border-[var(--border-strong)] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[var(--accent-primary)] focus-visible:outline-offset-2"
    >
      {/* OS Header Bar */}
      <div className="bg-[var(--bg-surface-elevated)] border-b border-[var(--border-hairline)] px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <span
            aria-hidden="true"
            className={`w-2 h-2 rounded-full shrink-0 ${
              project.featured
                ? 'bg-[var(--accent-primary)]'
                : 'bg-[var(--text-secondary)]'
            }`}
          />
          <span className="font-mono text-[12px] font-medium tracking-[0.02em] text-[var(--text-secondary)] truncate">
            {indexLabel} / {project.year || '2026'}
          </span>
          {project.featured && (
            <span className="px-2 py-0.5 rounded-[4px] bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] font-mono text-[10px] font-medium uppercase tracking-[0.04em] shrink-0">
              NỔI BẬT
            </span>
          )}
        </div>
        <span className="font-mono text-[11px] font-medium text-[var(--text-muted)] truncate shrink-0 max-w-[160px]">
          {project.role}
        </span>
      </div>

      {/* Card Body */}
      <div className="p-4 md:p-6 flex-1 flex flex-col gap-4">
        <ProjectThumbnail
          image={project.coverImage}
          title={project.title}
          year={project.year}
          aspectRatio="16/10"
          hoverZoom
        />

        <div className="space-y-2 flex-1">
          <h3 className="font-display font-semibold text-[18px] md:text-[20px] leading-[1.3] text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
            {project.title}
          </h3>
          <p className="text-[15px] leading-[1.6] text-[var(--text-secondary)] line-clamp-2">
            {richTextToPlainText(project.summary)}
          </p>
        </div>

        {/* Tối đa 4 tags + badge +N nếu dư */}
        {visibleTags.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {visibleTags.map((tag) => (
              <Tag key={`${tag.variant}-${tag.label}`} variant={tag.variant}>
                {tag.label}
              </Tag>
            ))}
            {overflowCount > 0 && (
              <Tag variant="neutral">+{overflowCount}</Tag>
            )}
          </div>
        )}

        {/* Card Footer */}
        <div className="pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2">
          <span className="font-mono text-[12px] font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
            Xem chi tiết
          </span>
          <ArrowUpRight
            className="w-4 h-4 text-[var(--text-secondary)] group-hover:text-[var(--accent-primary)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-150"
            aria-hidden="true"
          />
        </div>
      </div>
    </Link>
  );
}
