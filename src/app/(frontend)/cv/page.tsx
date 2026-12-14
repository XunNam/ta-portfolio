import React from 'react';
import type { Metadata } from 'next';
import { Download, ExternalLink, FileX2 } from 'lucide-react';
import { PDFViewerFrame } from '@/components/cv/PDFViewerFrame';
import { BentoCard } from '@/components/ui/BentoCard';
import { Button } from '@/components/ui/Button';
import { RichTextContent } from '@/components/ui/RichTextContent';
import { Tag } from '@/components/ui/Tag';
import { getCVData } from '@/lib/cms';
import { formatDateVi, formatFileSize } from '@/lib/format';
import { hasRichTextContent, richTextToPlainText } from '@/payload/utils/richText';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const cv = await getCVData();
  const title = cv?.pageTitle?.trim() || 'Hồ sơ năng lực (CV)';

  return {
    title: `${title} | Bùi Thế Anh`,
    alternates: { canonical: "/cv" },
    openGraph: { title: `${title} | Bùi Thế Anh`, url: "/cv" },
    description:
      richTextToPlainText(cv?.pageSubtitle) ||
      'Xem trực tuyến và tải xuống bản CV PDF mới nhất của Bùi Thế Anh.',
  };
}

export default async function CVPage() {
  const cvData = await getCVData();

  const pageTitle = cvData?.pageTitle?.trim() || 'Hồ sơ năng lực (CV)';
  const hasSubtitle = hasRichTextContent(cvData?.pageSubtitle);
  const pdfDocument = cvData?.pdfDocument ?? null;

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 pt-8 md:pt-12 pb-16 space-y-8">
      {/* Section/CVHeader */}
      <header className="space-y-5">
        <div className="space-y-2.5 max-w-[74ch]">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-[var(--text-muted)]">
            HỒ SƠ NĂNG LỰC // TÀI LIỆU PDF TỪ CMS
          </p>
          <h1 className="font-display font-bold text-[32px] md:text-[44px] leading-[1.15] tracking-[-0.025em] text-[var(--text-primary)]">
            {pageTitle}
          </h1>
          {hasSubtitle && (
            <RichTextContent
              content={cvData?.pageSubtitle}
              className="text-[16px] md:text-[18px] leading-[1.6] text-[var(--text-secondary)]"
            />
          )}
        </div>

        {/* Metadata tệp & 2 nút hành động (chỉ hiển thị khi có file PDF) */}
        {pdfDocument && (
          <div className="p-4 rounded-[12px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <Tag variant="accent-ai">PDF</Tag>
              <span className="font-mono text-[13px] font-medium text-[var(--text-primary)] break-all">
                {pdfDocument.filename}
              </span>
              <span className="font-mono text-[12px] text-[var(--text-muted)]">
                · {formatFileSize(pdfDocument.filesize)} · Cập nhật{' '}
                {formatDateVi(pdfDocument.updatedAt)}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href={pdfDocument.url}
                download={pdfDocument.filename}
                className="min-h-[44px] px-4 py-2.5 rounded-[6px] bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] border border-[var(--accent-primary)] font-semibold text-[14px] inline-flex items-center justify-center gap-2 hover:bg-[var(--accent-primary-hover)] transition-colors"
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Tải xuống PDF</span>
              </a>

              <a
                href={pdfDocument.url}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-4 py-2.5 rounded-[6px] bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] border border-[var(--border-hairline)] tactile-shadow font-medium text-[14px] inline-flex items-center justify-center gap-2 hover:bg-[var(--bg-subtle)] hover:border-[var(--border-strong)] transition-colors"
              >
                <span>Mở trong tab mới</span>
                <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        )}
      </header>

      {/* Trình xem PDF hoặc Empty State */}
      {pdfDocument ? (
        <PDFViewerFrame pdfDocument={pdfDocument} />
      ) : (
        <BentoCard
          headerLeft="TRẠNG THÁI · CHƯA CÓ FILE CV"
          headerRight="EMPTY"
          accentDotColor="neutral"
        >
          <div className="py-10 px-4 flex flex-col items-center text-center space-y-4">
            <div className="w-12 h-12 rounded-[10px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] flex items-center justify-center text-[var(--text-secondary)]">
              <FileX2 className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-1.5 max-w-[48ch]">
              <h2 className="font-display font-semibold text-[20px] text-[var(--text-primary)]">
                Hồ sơ CV hiện chưa được đính kèm
              </h2>
              <p className="text-[15px] leading-relaxed text-[var(--text-secondary)]">
                Tài liệu PDF chưa được tải lên hoặc vừa được gỡ bỏ trong trang quản trị CMS. Bạn có thể quay về trang chủ để xem các dự án hoặc liên hệ trực tiếp qua email.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Button variant="primary" href="/">
                Quay về Trang chủ
              </Button>
              <Button variant="secondary" href="/#contact">
                Xem thông tin liên hệ
              </Button>
            </div>
          </div>
        </BentoCard>
      )}
    </div>
  );
}
