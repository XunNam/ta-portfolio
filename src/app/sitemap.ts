import type { MetadataRoute } from 'next';
import { getPublishedProjects } from '@/lib/cms';
import { getSiteUrl } from '@/lib/site-url';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const projects = await getPublishedProjects();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
    },
    {
      url: `${siteUrl}/cv`,
    },
  ];

  const projectRoutes: MetadataRoute.Sitemap = projects.map((project) => ({
    url: `${siteUrl}/projects/${encodeURIComponent(project.slug)}`,
    lastModified: Number.isFinite(Date.parse(project.updatedAt ?? "")) ? project.updatedAt : undefined,
  }));

  return [...staticRoutes, ...projectRoutes];
}
