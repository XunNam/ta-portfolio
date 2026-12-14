import config from '@payload-config';
import { getPayload, type Payload } from 'payload';
import type {
  CVGlobal,
  DocumentMedia,
  Experience,
  HeroGlobal,
  ImageMedia,
  Project,
  PublishStatus,
  RichTextValue,
  SiteSettingsGlobal,
  SocialLinkItem,
} from '@/types/portfolio';
import { hasRichTextContent, isLexicalState } from '@/payload/utils/richText';
import { normalizeOrderedTagLabels } from '@/payload/utils/tags';
import { normalizeBentoLayout } from '@/lib/bento-layout';
import { sanitizeHttpUrl } from '@/lib/url';
import { isAdminUser } from '@/payload/access/isAdmin';

async function getSafePayload(): Promise<Payload | null> {
  try {
    return await getPayload({ config });
  } catch (error) {
    console.error('[CMS] Không thể kết nối Payload / MongoDB Atlas:', error);
    return null;
  }
}

export async function isAdminAuthenticated(reqHeaders: Headers): Promise<boolean> {
  const payload = await getSafePayload();
  if (!payload) return false;

  try {
    const { user, permissions } = await payload.auth({ headers: reqHeaders });
    return isAdminUser(user) && permissions.canAccessAdmin === true;
  } catch {
    return false;
  }
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function asOptionalString(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function asRichText(value: unknown): RichTextValue {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.length > 0 ? value : undefined;
  }
  if (isLexicalState(value)) {
    return value;
  }
  return undefined;
}

function normalizeImageMedia(value: unknown): ImageMedia | null {
  if (!value || typeof value !== 'object') return null;
  const doc = value as Record<string, unknown>;
  const url = sanitizeHttpUrl(asString(doc.url));
  if (!url) return null;

  return {
    id: asString(doc.id || doc._id),
    url,
    alt: asString(doc.alt, asString(doc.filename, 'Hình ảnh dự án')),
    width: typeof doc.width === 'number' ? doc.width : 1200,
    height: typeof doc.height === 'number' ? doc.height : 800,
    filename: asString(doc.filename),
    mimeType: asOptionalString(doc.mimeType),
  };
}

function normalizeDocumentMedia(value: unknown): DocumentMedia | null {
  if (!value || typeof value !== 'object') return null;
  const doc = value as Record<string, unknown>;
  const url = sanitizeHttpUrl(asString(doc.url));
  if (!url) return null;

  return {
    id: asString(doc.id || doc._id),
    url,
    filename: asString(doc.filename, 'cv.pdf'),
    mimeType: 'application/pdf',
    filesize: typeof doc.filesize === 'number' ? doc.filesize : 0,
    updatedAt: asString(doc.updatedAt, new Date().toISOString()),
  };
}

function normalizeProject(doc: Record<string, unknown>): Project {
  const rawGallery = Array.isArray(doc.gallery) ? doc.gallery : [];
  const gallery = rawGallery
    .map((entry) => {
      if (!entry || typeof entry !== 'object') return null;
      const item = entry as Record<string, unknown>;
      const image = normalizeImageMedia(item.image);
      if (!image) return null;
      return {
        image,
        caption: asOptionalString(item.caption),
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  return {
    id: asString(doc.id || doc._id),
    slug: asString(doc.slug),
    title: asString(doc.title),
    summary: asRichText(doc.summary) ?? '',
    status: (doc.status === 'draft' ? 'draft' : 'published') as PublishStatus,
    featured: Boolean(doc.featured),
    sortOrder: typeof doc.sortOrder === 'number' ? doc.sortOrder : 0,
    role: asString(doc.role),
    year: asString(doc.year),
    liveUrl: sanitizeHttpUrl(asOptionalString(doc.liveUrl)),
    githubUrl: sanitizeHttpUrl(asOptionalString(doc.githubUrl)),
    coverImage: normalizeImageMedia(doc.coverImage),
    gallery: gallery.length > 0 ? gallery : undefined,
    techStack: normalizeOrderedTagLabels(doc.techStack),
    aiTools: normalizeOrderedTagLabels(doc.aiTools),
    problem: asRichText(doc.problem) ?? '',
    solution: asRichText(doc.solution) ?? '',
    aiWorkflowNote: asRichText(doc.aiWorkflowNote),
    createdAt: asString(doc.createdAt),
    updatedAt: asString(doc.updatedAt),
  };
}

export async function getHeroData(): Promise<HeroGlobal | null> {
  const payload = await getSafePayload();
  if (!payload) return null;

  try {
    const doc = (await payload.findGlobal({
      slug: 'hero',
      overrideAccess: false,
      depth: 1,
    })) as unknown as Record<string, unknown>;

    return {
      isAvailable: typeof doc?.isAvailable === 'boolean' ? doc.isAvailable : true,
      availabilityText: asOptionalString(doc?.availabilityText),
      headline: asString(
        doc?.headline,
        'Kỹ sư Phần mềm kiến tạo sản phẩm web xúc giác với tốc độ tăng cường bởi AI.',
      ),
      subheadline:
        asRichText(doc?.subheadline) ??
        'Kết hợp tư duy Design Engineering (Next.js, Tailwind CSS, Framer Motion) cùng quy trình AI để biến ý tưởng thành giao diện hoàn chỉnh, mượt mà và chuẩn xác.',
      primaryCtaLabel: asString(doc?.primaryCtaLabel, 'Hồ sơ GitHub'),
      secondaryCtaLabel: asString(doc?.secondaryCtaLabel, 'Xem CV'),
      tertiaryCtaLabel: asString(doc?.tertiaryCtaLabel, 'Thông tin liên hệ'),
      avatar: normalizeImageMedia(doc?.avatar),
      personalNoteTitle: asOptionalString(doc?.personalNoteTitle),
      personalNote: asRichText(doc?.personalNote),
    };
  } catch (error) {
    console.error('[CMS] Lỗi đọc global hero:', error);
    return null;
  }
}

export async function getSiteSettings(): Promise<SiteSettingsGlobal | null> {
  const payload = await getSafePayload();
  if (!payload) return null;

  try {
    const doc = (await payload.findGlobal({
      slug: 'site-settings',
      overrideAccess: false,
      depth: 1,
    })) as unknown as Record<string, unknown>;

    const rawSteps = Array.isArray(doc?.aiWorkflowSteps) ? doc.aiWorkflowSteps : [];
    const aiWorkflowSteps = rawSteps
      .map((item) => {
        if (!item || typeof item !== 'object') return null;
        const step = item as Record<string, unknown>;
        return {
          stepIndex: asRichText(step.stepIndex),
          title: asRichText(step.title),
          description: asRichText(step.description) ?? '',
        };
      })
      .filter((item): item is NonNullable<typeof item> =>
        Boolean(
          item &&
            (hasRichTextContent(item.title) ||
              hasRichTextContent(item.stepIndex) ||
              hasRichTextContent(item.description)),
        ),
      );

    const validPlatforms = new Set(['github', 'linkedin', 'x', 'facebook', 'website']);
    const rawSocials = Array.isArray(doc?.socialLinks) ? doc.socialLinks : [];
    const socialLinks = rawSocials
      .map((item): SocialLinkItem | null => {
        if (!item || typeof item !== 'object') return null;
        const social = item as Record<string, unknown>;
        const url = sanitizeHttpUrl(asString(social.url));
        if (!url) return null;
        const rawPlatform = asString(social.platform, 'website');
        const platform = (
          validPlatforms.has(rawPlatform) ? rawPlatform : 'website'
        ) as SocialLinkItem['platform'];
        return {
          platform,
          label: asString(social.label, platform),
          url,
        };
      })
      .filter((item): item is SocialLinkItem => item !== null);

    return {
      brandName: asString(doc?.brandName, 'T.Anh // Dev'),
      roleTitle: asString(doc?.roleTitle, 'Software Engineer · AI-Augmented Frontend'),
      aboutTitle: asString(doc?.aboutTitle, 'Quy trình Frontend kết hợp AI'),
      aboutSummary: asRichText(doc?.aboutSummary) ?? '',
      aiWorkflowSteps,
      coreTechStack: normalizeOrderedTagLabels(doc?.coreTechStack),
      aiToolchain: normalizeOrderedTagLabels(doc?.aiToolchain),
      spotifyBadgeId: asOptionalString(doc?.spotifyBadgeId),
      contactEmail: asString(doc?.contactEmail, 'bui.theanh@outlook.com'),
      locationText: asString(doc?.locationText, 'TP.HCM · Trực tiếp / Từ xa'),
      availabilityNote: asRichText(doc?.availabilityNote) ?? '',
      socialLinks,
      seoDefaultDescription: asString(doc?.seoDefaultDescription),
      ogImage: normalizeImageMedia(doc?.ogImage),
      favicon: normalizeImageMedia(doc?.favicon),
      bentoLayout: normalizeBentoLayout(doc?.bentoLayout),
    };
  } catch (error) {
    console.error('[CMS] Lỗi đọc global site-settings:', error);
    return null;
  }
}

export async function getCVData(): Promise<CVGlobal | null> {
  const payload = await getSafePayload();
  if (!payload) return null;

  try {
    const doc = (await payload.findGlobal({
      slug: 'cv',
      overrideAccess: false,
      depth: 1,
    })) as unknown as Record<string, unknown>;

    return {
      pageTitle: asString(doc?.pageTitle, 'Hồ sơ năng lực (CV)'),
      pageSubtitle: asRichText(doc?.pageSubtitle),
      pdfDocument: normalizeDocumentMedia(doc?.pdfDocument),
      updatedAt: asString(doc?.updatedAt, new Date().toISOString()),
    };
  } catch (error) {
    console.error('[CMS] Lỗi đọc global cv:', error);
    return null;
  }
}

export async function getPublishedExperiences(): Promise<Experience[]> {
  const payload = await getSafePayload();
  if (!payload) return [];

  try {
    const result = await payload.find({
      collection: 'experiences',
      overrideAccess: false,
      where: {
        status: {
          equals: 'published',
        },
      },
      sort: 'sortOrder',
      limit: 50,
    });

    return result.docs.map((item) => {
      const doc = item as unknown as Record<string, unknown>;
      return {
        id: asString(doc.id || doc._id),
        role: asString(doc.role),
        organization: asString(doc.organization),
        startDate: asString(doc.startDate),
        endDate: asOptionalString(doc.endDate) ?? null,
        isCurrent: Boolean(doc.isCurrent),
        description: asRichText(doc.description),
        status: (doc.status === 'draft' ? 'draft' : 'published') as PublishStatus,
        sortOrder: typeof doc.sortOrder === 'number' ? doc.sortOrder : 0,
      };
    });
  } catch (error) {
    console.error('[CMS] Lỗi đọc collection experiences:', error);
    return [];
  }
}

export async function getPublishedProjects(): Promise<Project[]> {
  const payload = await getSafePayload();
  if (!payload) return [];

  try {
    const result = await payload.find({
      collection: 'projects',
      overrideAccess: false,
      where: {
        status: {
          equals: 'published',
        },
      },
      sort: 'sortOrder',
      depth: 2,
      limit: 50,
    });

    const projects = result.docs.map((item) =>
      normalizeProject(item as unknown as Record<string, unknown>),
    );

    return projects.sort((a, b) => {
      if (a.featured !== b.featured) {
        return a.featured ? -1 : 1;
      }
      if (a.sortOrder !== b.sortOrder) {
        return a.sortOrder - b.sortOrder;
      }
      const timeA = Date.parse(a.createdAt || '') || 0;
      const timeB = Date.parse(b.createdAt || '') || 0;
      return timeB - timeA;
    });
  } catch (error) {
    console.error('[CMS] Lỗi đọc collection projects:', error);
    return [];
  }
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const payload = await getSafePayload();
  if (!payload) return null;

  try {
    const result = await payload.find({
      collection: 'projects',
      overrideAccess: false,
      where: {
        and: [
          {
            slug: {
              equals: slug,
            },
          },
          {
            status: {
              equals: 'published',
            },
          },
        ],
      },
      depth: 2,
      limit: 1,
    });

    const first = result.docs[0];
    if (!first) return null;
    return normalizeProject(first as unknown as Record<string, unknown>);
  } catch (error) {
    console.error(`[CMS] Lỗi đọc dự án slug="${slug}":`, error);
    return null;
  }
}
