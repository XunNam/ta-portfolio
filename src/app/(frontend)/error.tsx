'use client';

import React, { useEffect } from 'react';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { BentoCard } from '@/components/ui/BentoCard';
import { Button } from '@/components/ui/Button';

export default function FrontendError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[Frontend ErrorBoundary]', error);
  }, [error]);

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-14 md:py-24">
      <div className="max-w-[680px] mx-auto">
        <BentoCard
          headerLeft="HỆ THỐNG · KHÔI PHỤC SỰ CỐ"
          headerRight="FALLBACK"
          accentDotColor="primary"
          bodyClassName="gap-6 p-6 md:p-10"
        >
          <div className="space-y-3">
            <span className="inline-block font-mono text-[12px] font-medium uppercase tracking-[0.04em] text-[var(--status-error)]">
              GIÁN ĐOẠN TẠM THỜI
            </span>
            <h1 className="font-display font-bold text-[28px] md:text-[36px] leading-[1.2] tracking-[-0.02em] text-[var(--text-primary)]">
              Đã có sự cố khi tải dữ liệu
            </h1>
            <p className="text-[15px] md:text-[16px] leading-[1.65] text-[var(--text-secondary)]">
              Hệ thống vừa gặp trục trặc tạm thời hoặc mất kết nối cơ sở dữ liệu. Vui lòng thử tải lại trang sau ít giây.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[var(--border-hairline)]">
            <Button variant="primary" onClick={() => reset()}>
              <RefreshCw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Thử tải lại</span>
            </Button>

            <Button variant="secondary" href="/">
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Quay về Trang chủ</span>
            </Button>
          </div>
        </BentoCard>
      </div>
    </div>
  );
}
