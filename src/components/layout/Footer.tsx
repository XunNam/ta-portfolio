import React from 'react';
import Link from 'next/link';

export interface FooterProps {
  brandName?: string;
  githubUrl?: string;
}

export function Footer({
  brandName = 'T.Anh // Dev',
  githubUrl = 'https://github.com/XunNam',
}: FooterProps) {
  return (
    <footer className="w-full border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] mt-auto">
      <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="font-mono text-[13px] font-medium text-[var(--text-primary)]">
            {brandName}
          </span>
          <span className="text-[13px] text-[var(--text-muted)]">
            © 2026 · Xây dựng bằng Next.js, Payload CMS &amp; AI Craft
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-5 font-mono text-[12px]">
          <Link
            href="/"
            className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            Trang chủ
          </Link>
          <Link
            href="/cv"
            className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            CV
          </Link>
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            GitHub
          </a>
          <a
            href="#top"
            className="font-medium text-[var(--accent-primary)] hover:text-[var(--accent-primary-hover)] transition-colors"
          >
            Về đầu trang ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
