import React from 'react';
import { BentoCard } from '@/components/ui/BentoCard';
import { Tag } from '@/components/ui/Tag';

export interface TechStackBentoCardProps {
  coreTechStack: string[];
  aiToolchain: string[];
  className?: string;
}

export function TechStackBentoCard({
  coreTechStack,
  aiToolchain,
  className = '',
}: TechStackBentoCardProps) {
  return (
    <BentoCard
      headerLeft="CÔNG NGHỆ · BỘ CÔNG CỤ"
      headerRight="STACK"
      accentDotColor="secondary"
      className={`hover:border-[var(--border-strong)] ${className}`.trim()}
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
  );
}
