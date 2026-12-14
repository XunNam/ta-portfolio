import type { GlobalConfig, Validate } from 'payload';
import { isAdminAccess } from '../access/isAdmin';
import { createRevalidateGlobalHook } from '../hooks/revalidate';
import { ensureLexicalAfterRead } from '../utils/richText';
import { createOrderedTagArrayField } from '../utils/tags';
import { previewImageFields, updatePreviewImage } from '../hooks/previewImage';
import { getSiteUrl } from '../../lib/site-url';

const OG_IMAGE_MIME_TYPES = new Set(['image/png', 'image/jpeg']);
const FAVICON_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/x-icon',
  'image/vnd.microsoft.icon',
]);

function createMediaMimeValidator(options: {
  allowedMimeTypes: Set<string>;
  allowIcoExtension?: boolean;
  errorMessage: string;
}): Validate<unknown> {
  return async (value, { req }) => {
    if (!value) return true;

    let mimeType = '';
    let filename = '';

    if (typeof value === 'object' && value !== null) {
      const mediaObj = value as Record<string, unknown>;
      if (typeof mediaObj.mimeType === 'string') {
        mimeType = mediaObj.mimeType;
      }
      if (typeof mediaObj.filename === 'string') {
        filename = mediaObj.filename;
      }
    }

    if (!mimeType && (typeof value === 'string' || typeof value === 'number') && req?.payload) {
      try {
        const mediaDoc = (await req.payload.findByID({
          collection: 'media',
          id: String(value),
          depth: 0,
        })) as unknown as Record<string, unknown> | null;

        if (mediaDoc) {
          if (typeof mediaDoc.mimeType === 'string') mimeType = mediaDoc.mimeType;
          if (typeof mediaDoc.filename === 'string') filename = mediaDoc.filename;
        }
      } catch {
        return true;
      }
    }

    if (!mimeType && !filename) return true;

    const normalizedMime = mimeType.toLowerCase();
    const isAllowedMime = options.allowedMimeTypes.has(normalizedMime);
    const isIcoByExtension =
      Boolean(options.allowIcoExtension) && filename.toLowerCase().endsWith('.ico');

    if (isAllowedMime || isIcoByExtension) {
      return true;
    }

    return options.errorMessage;
  };
}

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  access: {
    read: () => true,
    update: isAdminAccess,
  },
  label: 'Cài đặt Trang & Thông tin Cá nhân',
  hooks: {
    beforeChange: [
      ({ data, originalDoc, req }) => updatePreviewImage({
        data,
        original: originalDoc,
        source: getSiteUrl(),
        alt: 'Ảnh chụp trang chủ portfolio Bùi Thế Anh',
        req,
      }),
    ],
    afterChange: [createRevalidateGlobalHook(['/', '/cv'])],
  },
  fields: [
    {
      name: 'brandName',
      label: 'Tên thương hiệu (Brand Name)',
      type: 'text',
      required: true,
      defaultValue: 'T.Anh // Dev',
    },
    {
      name: 'roleTitle',
      label: 'Chức danh chuyên môn',
      type: 'text',
      required: true,
      defaultValue: 'Software Engineer · AI-Augmented Frontend',
    },
    {
      name: 'aboutTitle',
      label: 'Tiêu đề khối Giới thiệu & AI Workflow',
      type: 'text',
      required: true,
      defaultValue: 'Quy trình Frontend kết hợp AI',
    },
    {
      name: 'aboutSummary',
      label: 'Tóm tắt giới thiệu',
      type: 'richText',
      required: false,
      hooks: {
        afterRead: [ensureLexicalAfterRead],
      },
    },
    {
      name: 'aiWorkflowSteps',
      label: 'Các bước quy trình AI Workflow',
      type: 'array',
      required: false,
      fields: [
        {
          name: 'stepIndex',
          label: 'Số thứ tự (VD: 01)',
          type: 'richText',
          required: false,
          hooks: {
            afterRead: [ensureLexicalAfterRead],
          },
        },
        {
          name: 'title',
          label: 'Tên bước',
          type: 'richText',
          required: true,
          hooks: {
            afterRead: [ensureLexicalAfterRead],
          },
        },
        {
          name: 'description',
          label: 'Mô tả bước',
          type: 'richText',
          required: true,
          hooks: {
            afterRead: [ensureLexicalAfterRead],
          },
        },
      ],
    },
    createOrderedTagArrayField({
      name: 'coreTechStack',
      label: 'Công nghệ cốt lõi (Tech Stack)',
      singularLabel: 'Công nghệ',
      pluralLabel: 'Công nghệ',
    }),
    createOrderedTagArrayField({
      name: 'aiToolchain',
      label: 'Bộ công cụ AI (AI Toolchain)',
      singularLabel: 'Công cụ AI',
      pluralLabel: 'Bộ công cụ AI',
    }),
    {
      name: 'spotifyBadgeId',
      label: 'Spotify Stats Badge ID',
      type: 'text',
      required: false,
      defaultValue: 'c15237fc5206d23f570839d492859976a55763bb',
    },
    {
      name: 'contactEmail',
      label: 'Email liên hệ',
      type: 'email',
      required: true,
      defaultValue: 'bui.theanh@outlook.com',
    },
    {
      name: 'locationText',
      label: 'Địa điểm làm việc',
      type: 'text',
      required: true,
      defaultValue: 'TP.HCM · Trực tiếp / Từ xa',
    },
    {
      name: 'availabilityNote',
      label: 'Ghi chú sẵn sàng hợp tác',
      type: 'richText',
      required: false,
      hooks: {
        afterRead: [ensureLexicalAfterRead],
      },
    },
    {
      name: 'socialLinks',
      label: 'Liên kết mạng xã hội',
      type: 'array',
      required: false,
      fields: [
        {
          name: 'platform',
          label: 'Nền tảng',
          type: 'select',
          required: true,
          options: [
            { label: 'GitHub', value: 'github' },
            { label: 'LinkedIn', value: 'linkedin' },
            { label: 'X (Twitter)', value: 'x' },
            { label: 'Facebook', value: 'facebook' },
            { label: 'Website', value: 'website' },
          ],
        },
        {
          name: 'label',
          label: 'Nhãn hiển thị',
          type: 'text',
          required: true,
        },
        {
          name: 'url',
          label: 'Đường dẫn URL',
          type: 'text',
          required: true,
        },
      ],
    },
    {
      name: 'seoDefaultDescription',
      label: 'Mô tả SEO mặc định',
      type: 'textarea',
      required: false,
      defaultValue:
        'Portfolio cá nhân của Bùi Thế Anh (T.Anh // Dev) — Kỹ sư Phần mềm & Lập trình Frontend Ứng dụng AI tại TP.HCM.',
    },
    {
      name: 'ogImage',
      label: 'Ảnh preview chia sẻ liên kết (OG Image)',
      type: 'upload',
      relationTo: 'media',
      required: false,
      admin: {
        description:
          'Ảnh hiển thị khi gửi liên kết qua Zalo, Messenger, Facebook... Khuyến nghị 1200×630px. Chỉ nhận file PNG, JPG, JPEG.',
      },
      filterOptions: {
        mimeType: {
          in: ['image/png', 'image/jpeg'],
        },
      },
      validate: createMediaMimeValidator({
        allowedMimeTypes: OG_IMAGE_MIME_TYPES,
        errorMessage: 'Ảnh preview (OG Image) chỉ hỗ trợ định dạng PNG, JPG hoặc JPEG.',
      }),
    },
    ...previewImageFields(),
    {
      name: 'favicon',
      label: 'Favicon của trang',
      type: 'upload',
      relationTo: 'media',
      required: false,
      admin: {
        description:
          'Biểu tượng hiển thị trên tab trình duyệt. Khuyến nghị ảnh vuông (32×32px hoặc 512×512px). Nhận file PNG, JPG, JPEG hoặc ICO.',
      },
      filterOptions: {
        mimeType: {
          in: ['image/png', 'image/jpeg', 'image/x-icon', 'image/vnd.microsoft.icon'],
        },
      },
      validate: createMediaMimeValidator({
        allowedMimeTypes: FAVICON_MIME_TYPES,
        allowIcoExtension: true,
        errorMessage: 'Favicon chỉ hỗ trợ định dạng PNG, JPG, JPEG hoặc ICO.',
      }),
    },
    {
      name: 'bentoLayout',
      label: 'Cấu hình bố cục Bento Grid (JSON)',
      type: 'json',
      required: false,
      admin: {
        description:
          'Lưu tọa độ, kích thước cột và chế độ tự động lấp khoảng trống cho các thẻ Bento trên trang chủ. Khuyến nghị chỉnh trực tiếp bằng trình chỉnh sửa bố cục trên trang chủ.',
      },
    },
  ],
};
