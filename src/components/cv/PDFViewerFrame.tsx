'use client';

import React, { useState } from 'react';
import { Download, ExternalLink, FileText } from 'lucide-react';
import { BentoCard } from '@/components/ui/BentoCard';
import type { DocumentMedia } from '@/types/portfolio';

export interface PDFViewerFrameProps {
  pdfDocument: DocumentMedia;
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '—';
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function formatDateVi(isoString: string): string {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(d);
}

export function PDFViewerFrame({ pdfDocument }: PDFViewerFrameProps) {
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const embedUrl = `${pdfDocument.url}#view=FitH&toolbar=1`;

  return (
    <div className="space-y-4">
      {/* Desktop & Tablet (>= 768px): Nhúng PDF trực tiếp trong khung OS Craft */}
      <div className="hidden md:block">
        <BentoCard
          headerLeft={`XEM TRƯỚC PDF · ${pdfDocument.filename}`}
          headerRight={formatFileSize(pdfDocument.filesize)}
          accentDotColor="primary"
          bodyClassName="p-0"
        >
          <div className="relative w-full bg-[#FFFDF6]">
            {!iframeLoaded && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[var(--bg-surface)] text-[var(--text-secondary)]">
                <div className="w-8 h-8 rounded-full border-2 border-[var(--border-strong)] border-t-[var(--accent-primary)] animate-spin" />
                <span className="font-mono text-[12px]">
                  Đang tải trình xem PDF từ Cloudflare R2...
                </span>
              </div>
            )}

            <iframe
              src={embedUrl}
              title={`Xem trước CV PDF — ${pdfDocument.filename}`}
              onLoad={() => setIframeLoaded(true)}
              className="w-full min-h-[78vh] bg-[#FFFDF6] block border-0"
            />
          </div>

          <div className="bg-[var(--bg-surface-elevated)] border-t border-[var(--border-hairline)] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-[12px] text-[var(--text-muted)]">
              Nếu trình duyệt chặn hiển thị PDF trực tiếp, hãy mở trong tab mới hoặc tải xuống tệp.
            </span>
            <div className="flex items-center gap-4 font-mono text-[12px]">
              <a
                href={pdfDocument.url}
                download={pdfDocument.filename}
                className="inline-flex items-center gap-1.5 font-medium text-[var(--accent-primary)] hover:underline"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tải xuống</span>
              </a>
              <a
                href={pdfDocument.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-[var(--text-primary)] hover:underline"
              >
                <span>Mở tab mới</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </BentoCard>
      </div>

      {/* Mobile (< 768px): Mobile PDF Action Card thân thiện cảm ứng */}
      <div className="block md:hidden">
        <BentoCard
          headerLeft="HỒ SƠ PDF · DI ĐỘNG"
          headerRight="PDF"
          accentDotColor="primary"
          bodyClassName="gap-5"
        >
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-[10px] bg-[var(--accent-secondary-soft)] border border-[var(--border-hairline)] flex items-center justify-center text-[var(--accent-secondary)] shrink-0">
              <FileText className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="min-w-0 space-y-1">
              <p className="font-display font-semibold text-[16px] leading-snug text-[var(--text-primary)] break-all">
                {pdfDocument.filename}
              </p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[12px] text-[var(--text-muted)]">
                <span>Dung lượng: {formatFileSize(pdfDocument.filesize)}</span>
                <span>Cập nhật: {formatDateVi(pdfDocument.updatedAt)}</span>
              </div>
            </div>
          </div>

          <p className="text-[14px] leading-relaxed text-[var(--text-secondary)]">
            Trên thiết bị di động, mở toàn màn hình giúp đọc mượt nhiều trang và thu phóng rõ nét hơn.
          </p>

          <div className="flex flex-col gap-2.5">
            <a
              href={pdfDocument.url}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] w-full px-4 py-3 rounded-[6px] bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] border border-[var(--accent-primary)] font-semibold text-[15px] inline-flex items-center justify-center gap-2 hover:bg-[var(--accent-primary-hover)] transition-colors"
            >
              <span>Mở PDF toàn màn hình</span>
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>

            <a
              href={pdfDocument.url}
              download={pdfDocument.filename}
              className="min-h-[48px] w-full px-4 py-3 rounded-[6px] bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] border border-[var(--border-hairline)] tactile-shadow font-medium text-[15px] inline-flex items-center justify-center gap-2 hover:bg-[var(--bg-subtle)] hover:border-[var(--border-strong)] transition-colors"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Tải tệp PDF về máy</span>
            </a>
          </div>
        </BentoCard>
      </div>
    </div>
  );
}
