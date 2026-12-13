'use client';

import React, { useState } from 'react';
import { ArrowDown, ArrowUpRight, Check, Copy, FileText } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Tag } from '@/components/ui/Tag';
import { BentoCard } from '@/components/ui/BentoCard';
import { Toast } from '@/components/ui/Toast';

export function PhaseOnePreview() {
  const [toastOpen, setToastOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleTestCopy = () => {
    setCopied(true);
    setToastOpen(true);
    setTimeout(() => setCopied(false), 2000);
    setTimeout(() => setToastOpen(false), 3000);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-10 md:py-16 flex flex-col gap-12 md:gap-16">
      {/* Hero Foundation Preview */}
      <section className="flex flex-col items-start gap-6 max-w-[840px]">
        <Tag variant="status-dot">
          Phase 01 · Nền tảng Design System &amp; Responsive Shell
        </Tag>

        <h1 className="font-display text-[32px] md:text-[48px] leading-[1.16] md:leading-[1.12] font-bold tracking-[-0.025em] text-[var(--text-primary)]">
          Kỹ sư Phần mềm kiến tạo sản phẩm web xúc giác với tốc độ tăng cường bởi AI.
        </h1>

        <p className="text-[16px] md:text-[18px] leading-[1.6] text-[var(--text-secondary)] max-w-[680px]">
          Khung giao diện nền tảng sử dụng bộ màu Giấy cổ ấm (Old Paper) và Than ấm (Warm Charcoal), hỗ trợ đầy đủ tiếng Việt với Plus Jakarta Sans, Inter và JetBrains Mono.
        </p>

        {/* Core CTAs đúng thứ tự ưu tiên */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Button variant="primary" href="https://github.com/XunNam" external>
            <span>Hồ sơ GitHub</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </Button>
          <Button variant="secondary" href="#foundation-grid">
            <FileText className="w-4 h-4" aria-hidden="true" />
            <span>Xem CV</span>
          </Button>
          <Button variant="ghost" href="#contact-preview">
            <span>Thông tin liên hệ</span>
            <ArrowDown className="w-4 h-4" aria-hidden="true" />
          </Button>
        </div>
      </section>

      {/* Bento Primitives & Vietnamese Typography Check */}
      <section id="foundation-grid" className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[12px] font-medium tracking-[0.04em] text-[var(--text-muted)]">
            01 // KIỂM CHỨNG DESIGN TOKENS &amp; PHÔNG CHỮ TIẾNG VIỆT
          </span>
          <span className="font-mono text-[12px] text-[var(--text-muted)]">
            PHASE 01 PREVIEW
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <BentoCard
            className="md:col-span-7"
            headerLeft="BỘ CHỮ & BẢNG DẤU TIẾNG VIỆT"
            headerRight="WCAG AA"
            accentDotColor="primary"
          >
            <div className="flex flex-col gap-4">
              <p className="text-[15px] leading-[1.6] text-[var(--text-primary)]">
                Kiểm thử hiển thị dấu tiếng Việt đầy đủ: Ă, Â, Đ, Ê, Ô, Ơ, Ư — dấu huyền, sắc, hỏi, ngã, nặng đều rõ nét ở cả Chế độ Sáng và Chế độ Tối.
              </p>
              <div className="flex flex-wrap gap-2">
                <Tag variant="neutral">Next.js 15</Tag>
                <Tag variant="neutral">TypeScript</Tag>
                <Tag variant="neutral">Tailwind CSS v4</Tag>
                <Tag variant="accent-ai">Framer Motion</Tag>
                <Tag variant="accent-ai">Payload CMS (Phase 02)</Tag>
              </div>
            </div>
          </BentoCard>

          <BentoCard
            id="contact-preview"
            className="md:col-span-5"
            headerLeft="THỬ NGHIỆM TOAST & BUTTON STATES"
            headerRight="TACTILE UI"
            accentDotColor="secondary"
          >
            <div className="flex flex-col justify-between gap-4 flex-1">
              <p className="text-[14px] leading-[1.6] text-[var(--text-secondary)]">
                Nhấn nút bên dưới để kiểm tra phản hồi chuyển trạng thái và thông báo nổi (Toast).
              </p>
              <Button variant="secondary" onClick={handleTestCopy}>
                {copied ? (
                  <>
                    <Check
                      className="w-4 h-4 text-[var(--accent-secondary)]"
                      aria-hidden="true"
                    />
                    <span>Đã sao chép ✓</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>Thử sao chép Email</span>
                  </>
                )}
              </Button>
            </div>
          </BentoCard>
        </div>
      </section>

      <Toast
        visible={toastOpen}
        status="success"
        message="Đã sao chép email mẫu thành công!"
        onClose={() => setToastOpen(false)}
      />
    </div>
  );
}
