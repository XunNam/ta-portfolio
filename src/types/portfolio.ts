export type PublishStatus = 'draft' | 'published';

export interface ImageMedia {
  id: string;
  url: string;
  alt: string;
  width: number;
  height: number;
  filename: string;
}

export interface DocumentMedia {
  id: string;
  url: string;
  filename: string;
  mimeType: 'application/pdf';
  filesize: number;
  updatedAt: string;
}

export interface HeroGlobal {
  availabilityText?: string;
  headline: string;
  subheadline: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  tertiaryCtaLabel: string;
  avatar?: ImageMedia | null;
  personalNoteTitle?: string;
  personalNote?: string;
}

export interface Experience {
  id: string;
  role: string;
  organization: string;
  startDate: string;
  endDate?: string | null;
  isCurrent: boolean;
  description?: string;
  status: PublishStatus;
  sortOrder: number;
}

export interface SocialLinkItem {
  platform: 'github' | 'linkedin' | 'x' | 'facebook' | 'website';
  label: string;
  url: string;
}

export interface SiteSettingsGlobal {
  brandName: string;
  roleTitle: string;
  aboutTitle: string;
  aboutSummary: string;
  aiWorkflowSteps: Array<{
    stepIndex: string;
    title: string;
    description: string;
  }>;
  coreTechStack: string[];
  aiToolchain: string[];
  spotifyBadgeId?: string;
  contactEmail: string;
  locationText: string;
  availabilityNote: string;
  socialLinks: SocialLinkItem[];
  seoDefaultDescription: string;
}

export interface CVGlobal {
  pageTitle: string;
  pageSubtitle?: string;
  pdfDocument: DocumentMedia | null;
  updatedAt: string;
}

export interface R2FileMeta {
  id: string;
  r2Key: string;
  description?: string;
  updatedAt: string;
}

export interface R2ObjectItem {
  key: string;
  filename: string;
  size: number;
  lastModified: string;
  publicUrl: string;
  description: string;
  cmsSource?: 'media' | 'documents' | 'r2-only';
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  summary: string;
  status: PublishStatus;
  featured: boolean;
  sortOrder: number;
  role: string;
  year: string;
  liveUrl?: string;
  githubUrl?: string;
  coverImage: ImageMedia | null;
  gallery?: Array<{
    image: ImageMedia;
    caption?: string;
  }>;
  techStack: string[];
  aiTools: string[];
  problem: string;
  solution: string;
  aiWorkflowNote?: string;
  createdAt: string;
  updatedAt: string;
}
