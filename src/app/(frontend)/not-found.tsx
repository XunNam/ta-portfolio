import React from 'react';
import { ArrowLeft, FileText } from 'lucide-react';
import { BentoCard } from '@/components/ui/BentoCard';
import { Button } from '@/components/ui/Button';

export default function NotFoundPage() {
  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-14 md:py-24">
      <div className="max-w-[680px] mx-auto">
        <BentoCard
          headerLeft="HỆ THỐNG · TRẠNG THÁI 404"
          headerRight="HTTP 404"
          accentDotColor="primary"
          bodyClassName="gap-6 p-6 md:p-10"
        >
          <div className="space-y-3">
            <span className="inline-block font-mono text-[12px] font-medium uppercase tracking-[0.04em] text-[var(--status-error)]">
              LỖI 404 // KHÔNG TÌM THẤY TRANG
            </span>
            <h1 className="font-display font-bold text-[32px] md:text-[42px] leading-[1.15] tracking-[-0.025em] text-[var(--text-primary)]">
              404 — Không tìm thấy trang
            </h1>
            <p className="text-[16px] leading-[1.65] text-[var(--text-secondary)]">
              Đường dẫn bạn vừa truy cập không tồn tại, đã được di chuyển hoặc nội dung hiện đang ở trạng thái bản nháp.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[var(--border-hairline)]">
            <Button variant="primary" href="/">
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Quay về Trang chủ</span>
            </Button>

            <Button variant="secondary" href="/cv">
              <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Xem CV</span>
            </Button>
          </div>
        </BentoCard>
      </div>
    </div>
  );
}
