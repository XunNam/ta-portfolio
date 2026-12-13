import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProjectCaseStudy } from '@/components/projects/ProjectCaseStudy';
import { getProjectBySlug, getPublishedProjects } from '@/lib/cms';
import { richTextToPlainText } from '@/payload/utils/richText';

export const dynamic = 'force-dynamic';

interface ProjectDetailPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({
  params,
}: ProjectDetailPageProps): Promise<Metadata> {
  const { slug: rawSlug } = await params;
  const slug = decodeURIComponent(rawSlug);
  const project = await getProjectBySlug(slug);

  if (!project) {
    return {
      title: 'Không tìm thấy dự án | T.Anh // Dev',
    };
  }

  const summaryText = richTextToPlainText(project.summary);

  return {
    title: `${project.title} | T.Anh // Dev`,
    description: summaryText,
    openGraph: {
      title: `${project.title} | T.Anh // Dev`,
      description: summaryText,
      type: 'article',
      locale: 'vi_VN',
      ...(project.coverImage?.url
        ? {
            images: [
              {
                url: project.coverImage.url,
                alt: project.coverImage.alt || project.title,
              },
            ],
          }
        : {}),
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: ProjectDetailPageProps) {
  const { slug: rawSlug } = await params;
  const slug = decodeURIComponent(rawSlug);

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
