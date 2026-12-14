import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProjectCaseStudy } from '@/components/projects/ProjectCaseStudy';
import { getProjectBySlug, getPublishedProjects, getSiteSettings } from '@/lib/cms';
import { richTextToPlainText } from '@/payload/utils/richText';

export const dynamic = 'force-dynamic';

interface ProjectDetailPageProps {
  params: Promise<{
    slug: string;
  }>;
}

function safeDecodeSlug(raw: string): string | null {
  try {
    return decodeURIComponent(raw);
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: ProjectDetailPageProps): Promise<Metadata> {
  const { slug: rawSlug } = await params;
  const slug = safeDecodeSlug(rawSlug);
  if (!slug) {
    return {
      title: 'Không tìm thấy dự án | T.Anh // Dev',
    };
  }
  const [project, siteSettings] = await Promise.all([
    getProjectBySlug(slug),
    getSiteSettings(),
  ]);

  if (!project) {
    return {
      title: 'Không tìm thấy dự án | T.Anh // Dev',
    };
  }

  const summaryText = richTextToPlainText(project.summary);
  const previewImage = project.coverImage ?? siteSettings?.ogImage ?? null;
  const pageTitle = `${project.title} | T.Anh // Dev`;

  return {
    title: pageTitle,
    alternates: { canonical: `/projects/${encodeURIComponent(project.slug)}` },
    description: summaryText,
    openGraph: {
      title: pageTitle,
      description: summaryText,
      type: 'article',
      url: `/projects/${encodeURIComponent(project.slug)}`,
      locale: 'vi_VN',
      ...(previewImage?.url
        ? {
            images: [
              {
                url: previewImage.url,
                width: previewImage.width,
                height: previewImage.height,
                alt: previewImage.alt || project.title,
              },
            ],
          }
        : {}),
    },
    ...(previewImage?.url
      ? {
          twitter: {
            card: 'summary_large_image',
            title: pageTitle,
            description: summaryText,
            images: [previewImage.url],
          },
        }
      : {}),
  };
}

export default async function ProjectDetailPage({
  params,
}: ProjectDetailPageProps) {
  const { slug: rawSlug } = await params;
  const slug = safeDecodeSlug(rawSlug);
  if (!slug) {
    notFound();
  }

  const [project, allPublished] = await Promise.all([
    getProjectBySlug(slug),
    getPublishedProjects(),
  ]);

  if (!project) {
    notFound();
  }

  const currentIdx = allPublished.findIndex(
    (item) => item.slug === project.slug || item.id === project.id,
  );
  const prevProject = currentIdx > 0 ? allPublished[currentIdx - 1] : null;
  const nextProject =
    currentIdx >= 0 && currentIdx < allPublished.length - 1
      ? allPublished[currentIdx + 1]
      : null;

  return (
    <ProjectCaseStudy
      project={project}
      prevProject={prevProject}
      nextProject={nextProject}
    />
  );
}
