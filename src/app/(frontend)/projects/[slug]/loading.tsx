import React from 'react';

export default function ProjectDetailLoading() {
  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 pt-8 md:pt-12 pb-16 space-y-8 animate-pulse">
      {/* Breadcrumb & Header Skeleton */}
      <div className="space-y-4">
        <div className="h-4 w-56 rounded-[6px] bg-[var(--bg-subtle)]" />
        <div className="flex gap-2">
          <div className="h-6 w-24 rounded-[6px] bg-[var(--bg-subtle)]" />
          <div className="h-6 w-16 rounded-[6px] bg-[var(--bg-subtle)]" />
        </div>
        <div className="h-10 md:h-12 w-full max-w-[680px] rounded-[8px] bg-[var(--bg-subtle)]" />
        <div className="h-5 w-full max-w-[540px] rounded-[6px] bg-[var(--bg-subtle)]" />
      </div>

      {/* Hero Media Skeleton */}
      <div className="rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
        <div className="w-full aspect-[16/9] rounded-[8px] bg-[var(--bg-subtle)]" />
      </div>

      {/* 8 + 4 Case Study Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        <div className="lg:col-span-8 space-y-6">
          <div className="h-44 rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]" />
          <div className="h-44 rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]" />
        </div>
        <div className="lg:col-span-4">
          <div className="h-64 rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]" />
        </div>
      </div>
    </div>
  );
}
