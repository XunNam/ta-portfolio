'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import './r2-file-manager.css';

export function R2NavLink() {
  const pathname = usePathname();
  const isActive = pathname?.startsWith('/admin/r2-files');

  return (
    <Link
      href="/admin/r2-files"
      className={`r2-nav-link ${isActive ? 'r2-nav-link--active' : ''}`}
    >
      <span aria-hidden="true">☁</span>
      <span>Quản lý Tệp R2</span>
    </Link>
  );
}
