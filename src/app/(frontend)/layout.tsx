import React from 'react';
import type { Metadata } from 'next';
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import '../globals.css';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { MotionProvider } from '@/components/providers/MotionProvider';
import { getPublishedExperiences, getSiteSettings } from '@/lib/cms';
import { getSiteUrl } from '@/lib/site-url';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const inter = Inter({
  preload: false,
  subsets: ['latin', 'vietnamese'],
  variable: '--font-inter',
  display: 'swap',
});

const jetBrainsMono = JetBrains_Mono({
  preload: false,
  subsets: ['latin', 'vietnamese'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const [siteSettings, siteUrl] = await Promise.all([
    getSiteSettings(),
    Promise.resolve(getSiteUrl()),
  ]);

  const brandName = siteSettings?.brandName?.trim() || 'T.Anh // Dev';
  const roleTitle =
    siteSettings?.roleTitle?.trim() ||
    'Kỹ sư Phần mềm & Lập trình Frontend Ứng dụng AI';
  const description =
    siteSettings?.seoDefaultDescription?.trim() ||
    'Portfolio cá nhân của Bùi Thế Anh theo phong cách Swiss Editorial & Tactile Bento. Thiết kế và phát triển sản phẩm web bằng Next.js, Tailwind CSS, Framer Motion và Payload CMS.';
  const ogImage = siteSettings?.ogImage;
  const favicon = siteSettings?.favicon;
  const title = `${brandName} — ${roleTitle}`;

  return {
    robots: process.env.VERCEL_ENV === 'preview' ? { index: false, follow: false } : undefined,
    metadataBase: new URL(siteUrl),
    title,
    description,
    ...(favicon?.url
      ? {
          icons: {
            icon: [
              {
                url: favicon.url,
                ...(favicon.mimeType ? { type: favicon.mimeType } : {}),
              },
            ],
            shortcut: [
              {
                url: favicon.url,
                ...(favicon.mimeType ? { type: favicon.mimeType } : {}),
              },
            ],
            apple: [{ url: favicon.url }],
          },
        }
      : {}),
    openGraph: {
      title,
      description,
      url: siteUrl,
      siteName: brandName,
      locale: 'vi_VN',
      type: 'website',
      ...(ogImage?.url
        ? {
            images: [
              {
                url: ogImage.url,
                width: ogImage.width,
                height: ogImage.height,
                alt: ogImage.alt || brandName,
              },
            ],
          }
        : {}),
    },
    ...(ogImage?.url
      ? {
          twitter: {
            card: 'summary_large_image',
            title,
            description,
            images: [ogImage.url],
          },
        }
      : {}),
  };
}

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
        <MotionProvider>
          <Navbar
            brandName={brandName}
            githubUrl={githubUrl}
            showTimelineLink={showTimelineLink}
          />
          <main className="flex-1">{children}</main>
          <Footer brandName={brandName} githubUrl={githubUrl} />
        </MotionProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
