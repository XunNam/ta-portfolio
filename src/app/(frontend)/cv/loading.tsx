import React from 'react';

export default function CVLoading() {
  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 pt-8 md:pt-12 pb-16 space-y-6 animate-pulse">
      {/* Header Skeleton */}
      <div className="space-y-3">
        <div className="h-4 w-64 rounded-[6px] bg-[var(--bg-subtle)]" />
        <div className="h-10 w-full max-w-[420px] rounded-[8px] bg-[var(--bg-subtle)]" />
        <div className="h-5 w-full max-w-[540px] rounded-[6px] bg-[var(--bg-subtle)]" />
      </div>

      {/* Metadata & Actions Skeleton */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-3 border-y border-[var(--border-hairline)]">
        <div className="h-5 w-52 rounded-[6px] bg-[var(--bg-subtle)]" />
        <div className="flex gap-2.5">
          <div className="h-11 w-36 rounded-[6px] bg-[var(--bg-subtle)]" />
          <div className="h-11 w-36 rounded-[6px] bg-[var(--bg-subtle)]" />
        </div>
      </div>

      {/* A4 Proportioned Viewer Skeleton */}
      <div className="rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 md:p-10 flex flex-col items-center justify-center">
        <div className="w-full max-w-[720px] aspect-[1/1.414] rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] flex items-center justify-center">
          <span className="font-mono text-[13px] text-[var(--text-muted)]">
            Đang tải tài liệu PDF...
          </span>
        </div>
      </div>
    </div>
  );
}
