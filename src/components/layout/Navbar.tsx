'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { MobileDrawer, type NavItem } from './MobileDrawer';

export interface NavbarProps {
  brandName?: string;
  githubUrl?: string;
  showTimelineLink?: boolean;
}

export function Navbar({
  brandName = 'T.Anh // Dev',
  githubUrl = 'https://github.com/XunNam',
  showTimelineLink = true,
}: NavbarProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navItems: NavItem[] = useMemo(() => {
    const items: NavItem[] = [];
    if (showTimelineLink) {
      items.push({ label: 'Lộ trình', href: '/#timeline', index: '01' });
    }
    items.push({
      label: 'Dự án',
      href: '/#projects',
      index: showTimelineLink ? '02' : '01',
    });
    items.push({
      label: 'CV',
      href: '/cv',
      index: showTimelineLink ? '03' : '02',
    });
    items.push({
      label: 'Liên hệ',
      href: '/#contact',
      index: showTimelineLink ? '04' : '03',
    });
    return items;
  }, [showTimelineLink]);

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[var(--bg-canvas)]/90 backdrop-blur-md border-b border-[var(--border-hairline)]">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 font-mono text-[14px] font-medium tracking-[0.02em] text-[var(--text-primary)] hover:opacity-85 transition-opacity"
          >
            <span
              aria-hidden="true"
              className="w-2.5 h-2.5 rounded-full bg-[var(--accent-primary)] shrink-0"
            />
            <span>{brandName}</span>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Điều hướng chính"
            className="hidden md:flex items-center gap-6"
          >
            {navItems.map((item) => {
              const isActive =
                item.href === '/cv'
                  ? pathname === '/cv'
                  : item.href === '/#projects' && pathname.startsWith('/projects');

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 text-[14px] font-medium transition-colors ${
                    isActive
                      ? 'text-[var(--accent-primary)] font-semibold'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)]"
                    />
                  )}
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <ThemeToggle />
          </nav>

          {/* Mobile Controls: giữ ThemeToggle luôn nhìn thấy cạnh nút Menu */}
          <div className="flex md:hidden items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Mở trình đơn điều hướng"
              aria-expanded={drawerOpen}
              className="min-w-[44px] min-h-[44px] px-2.5 rounded-[8px] bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] inline-flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <MobileDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        navItems={navItems}
        githubUrl={githubUrl}
      />
    </>
  );
}
