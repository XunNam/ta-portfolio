import React from 'react';
import { BentoCard } from '@/components/ui/BentoCard';
import { RichTextContent } from '@/components/ui/RichTextContent';
import { hasRichTextContent } from '@/payload/utils/richText';
import type { RichTextValue, SiteSettingsGlobal } from '@/types/portfolio';

export interface AiWorkflowBentoCardProps {
  aboutTitle: string;
  aboutSummary?: RichTextValue;
  workflowSteps: SiteSettingsGlobal['aiWorkflowSteps'];
  className?: string;
}

export function AiWorkflowBentoCard({
  aboutTitle,
  aboutSummary,
  workflowSteps,
  className = '',
}: AiWorkflowBentoCardProps) {
  return (
    <BentoCard
      headerLeft="GIỚI THIỆU · QUY TRÌNH AI"
      headerRight="01"
      accentDotColor="primary"
      className={`hover:border-[var(--border-strong)] ${className}`.trim()}
      bodyClassName="gap-5"
    >
      <div className="space-y-2">
        <h3 className="font-display font-semibold text-[18px] md:text-[20px] leading-[1.3] text-[var(--text-primary)]">
          {aboutTitle || 'Quy trình Frontend kết hợp AI'}
        </h3>
        {hasRichTextContent(aboutSummary) && (
          <RichTextContent
            content={aboutSummary}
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
  );
}
