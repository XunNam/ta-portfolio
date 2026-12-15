import React from 'react';
import { CardReveal } from '@/components/ui/MotionPrimitives';
import { RichTextContent } from '@/components/ui/RichTextContent';
import { Tag } from '@/components/ui/Tag';
import { hasRichTextContent } from '@/payload/utils/richText';
import type { Experience } from '@/types/portfolio';

export interface TimelineSectionProps {
  experiences: Experience[];
}

/**
 * Mốc thời gian dạng chữ. Với công việc đang làm ("Đến nay"), chỉ trả về
 * "[Ngày bắt đầu] —" để phần kết thúc được thay bằng tag "Đến nay".
 */
function formatRangeLabel(exp: Experience, isOngoing: boolean): string {
  const start = exp.startDate?.trim() || '—';
  if (isOngoing) {
    return `${start} —`;
  }
  return `${start} — ${exp.endDate?.trim()}`;
}

export function TimelineSection({ experiences }: TimelineSectionProps) {
  if (!Array.isArray(experiences) || experiences.length === 0) {
    return null;
  }

  return (
    <section
      id="timeline"
      aria-labelledby="timeline-heading"
      className="max-w-[1200px] mx-auto px-4 md:px-6 pb-12 md:pb-16 scroll-mt-24"
    >
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-[var(--text-muted)]">
            02 // LỘ TRÌNH CÔNG VIỆC
          </p>
          <h2
            id="timeline-heading"
            className="mt-1 font-display font-bold text-[24px] md:text-[30px] leading-[1.25] tracking-[-0.02em] text-[var(--text-primary)]"
          >
            Lộ trình công việc
          </h2>
        </div>
        <span className="font-mono text-[12px] text-[var(--text-muted)]">
          {experiences.length} cột mốc đã công bố
        </span>
      </div>

      <ol className="relative ml-3 md:ml-4 border-l border-[var(--border-hairline)] space-y-5">
        {experiences.map((exp, index) => {
          const isOngoing = Boolean(exp.isCurrent || !exp.endDate?.trim());
          const hasDescription = hasRichTextContent(exp.description);

          return (
            <li key={exp.id || `${exp.role}-${index}`} className="relative pl-6 md:pl-8">
              {/* Timeline marker dot */}
              <span
                aria-hidden="true"
                className={`absolute -left-[5.5px] top-6 w-2.5 h-2.5 rounded-full border-2 border-[var(--bg-canvas)] ${
                  isOngoing
                    ? 'bg-[var(--accent-secondary)] ring-4 ring-[var(--accent-secondary-soft)]'
                    : 'bg-[var(--border-strong)]'
                }`}
              />

              <CardReveal delay={Math.min(index * 0.04, 0.16)}>
                <article className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[12px] p-4 md:p-6 hover:border-[var(--border-strong)] transition-colors duration-150">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-[12px] font-medium text-[var(--text-secondary)]">
                        {formatRangeLabel(exp, isOngoing)}
                      </span>
                      {isOngoing && <Tag variant="status-dot">Đến nay</Tag>}
                    </div>
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>

                  <h3 className="font-display font-semibold text-[18px] md:text-[20px] leading-[1.35] text-[var(--text-primary)]">
                    {exp.role}
                  </h3>
                  <p className="mt-1 font-mono text-[13px] font-medium text-[var(--accent-primary)]">
                    {exp.organization}
                  </p>

                  {hasDescription && (
                    <RichTextContent
                      content={exp.description}
                      className="mt-3 text-[15px] leading-[1.6] text-[var(--text-secondary)]"
                    />
                  )}
                </article>
              </CardReveal>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
