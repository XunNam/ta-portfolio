import React from 'react';
import type { Metadata } from 'next';
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import '../globals.css';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { getPublishedExperiences, getSiteSettings } from '@/lib/cms';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-inter',
  display: 'swap',
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'T.Anh // Dev — Kỹ sư Phần mềm & Lập trình Frontend Ứng dụng AI',
  description:
    'Portfolio cá nhân của Bùi Thế Anh theo phong cách Swiss Editorial & Tactile Bento. Thiết kế và phát triển sản phẩm web bằng Next.js, Tailwind CSS, Framer Motion và Payload CMS.',
};

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var saved = localStorage.getItem('portfolio-theme');
    if (saved === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default async function FrontendLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [siteSettings, experiences] = await Promise.all([
    getSiteSettings(),
    getPublishedExperiences(),
  ]);

  const brandName = siteSettings?.brandName?.trim() || 'T.Anh // Dev';
  const githubUrl =
    siteSettings?.socialLinks?.find((item) => item.platform === 'github')?.url?.trim() ||
    'https://github.com/XunNam';
  const showTimelineLink = experiences.length > 0;

  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${inter.variable} ${jetBrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body
        id="top"
        className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] font-sans antialiased selection:bg-[var(--accent-primary)] selection:text-[var(--accent-primary-fg)]"
      >
        <Navbar
          brandName={brandName}
          githubUrl={githubUrl}
          showTimelineLink={showTimelineLink}
        />
        <main className="flex-1">{children}</main>
        <Footer brandName={brandName} githubUrl={githubUrl} />
      </body>
    </html>
  );
}
