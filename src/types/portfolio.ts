export type PublishStatus = 'draft' | 'published';

export interface LexicalNode {
  type: string;
  version?: number;
  text?: string;
  format?: number | string;
  detail?: number;
  mode?: string;
  style?: string;
  tag?: string;
  listType?: 'bullet' | 'number' | 'check' | string;
  start?: number;
  checked?: boolean;
  direction?: 'ltr' | 'rtl' | null;
  indent?: number;
  fields?: {
    url?: string;
    newTab?: boolean;
    linkType?: string;
    [key: string]: unknown;
  };
  url?: string;
  newTab?: boolean;
  children?: LexicalNode[];
  [key: string]: unknown;
}

export interface LexicalSerializedState {
  root: LexicalNode;
  [key: string]: unknown;
}

export type RichTextValue = string | LexicalSerializedState | null | undefined;

export interface ImageMedia {
  variants?: { url: string; width: number }[];
  id: string;
  url: string;
  alt: string;
  width: number;
  height: number;
  filename: string;
  mimeType?: string;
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
  isAvailable?: boolean;
  availabilityText?: string;
  headline: string;
  subheadline: RichTextValue;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  tertiaryCtaLabel: string;
  avatar?: ImageMedia | null;
  personalNoteTitle?: string;
  personalNote?: RichTextValue;
}

export interface Experience {
  id: string;
  role: string;
  organization: string;
  startDate: string;
  endDate?: string | null;
  isCurrent: boolean;
  description?: RichTextValue;
  status: PublishStatus;
  sortOrder: number;
}

export interface SocialLinkItem {
  platform: 'github' | 'linkedin' | 'x' | 'facebook' | 'website';
  label: string;
  url: string;
}

export type BentoCardId =
  | 'profile'
  | 'ai-workflow'
  | 'spotify'
  | 'tech-stack'
  | 'contact';

export type BentoCompactMode = 'vertical' | 'none';

export type BentoBreakpoint = 'lg' | 'md' | 'sm';

export interface BentoLayoutItem {
  i: BentoCardId;
  x: number;
  y: number;
  w: number;
  h: number;
  minW?: number;
  maxW?: number;
  hidden?: boolean;
}

export interface BentoLayoutConfig {
  version: number;
  compactMode: BentoCompactMode;
  autoHeight: boolean;
  layouts: Record<BentoBreakpoint, BentoLayoutItem[]>;
}

export interface SiteSettingsGlobal {
  brandName: string;
  roleTitle: string;
  aboutTitle: string;
  aboutSummary: RichTextValue;
  aiWorkflowSteps: Array<{
    stepIndex: RichTextValue;
    title: RichTextValue;
    description: RichTextValue;
  }>;
  coreTechStack: string[];
  aiToolchain: string[];
  spotifyBadgeId?: string;
  contactEmail: string;
  locationText: string;
  availabilityNote: RichTextValue;
  socialLinks: SocialLinkItem[];
  seoDefaultDescription: string;
  ogImage?: ImageMedia | null;
  favicon?: ImageMedia | null;
  bentoLayout?: BentoLayoutConfig | null;
}

export interface CVGlobal {
  pageTitle: string;
  pageSubtitle?: RichTextValue;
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
  summary: RichTextValue;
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
  problem: RichTextValue;
  solution: RichTextValue;
  aiWorkflowNote?: RichTextValue;
  createdAt: string;
  updatedAt: string;
}
