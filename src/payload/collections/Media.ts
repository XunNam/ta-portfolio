import type { CollectionConfig } from 'payload';
import { isAdminAccess } from '../access/isAdmin';

const MAX_IMAGE_SIZE_BYTES = 4 * 1024 * 1024; // 4MB tối ưu cho Vercel Serverless
const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/x-icon',
  'image/vnd.microsoft.icon',
]);

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: () => true,
    create: isAdminAccess,
    update: isAdminAccess,
    delete: isAdminAccess,
  },
  admin: {
    useAsTitle: 'alt',
  },
  labels: {
    singular: 'Hình ảnh (R2)',
    plural: 'Hình ảnh (R2)',
  },
  upload: {
    disableLocalStorage: true,
    imageSizes: [480, 960, 1440].map((width) => ({
      name: 'web-' + width,
      width,
      withoutEnlargement: true,
      formatOptions: { format: 'webp', options: { quality: 78 } },
    })),
    mimeTypes: [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/avif',
      'image/x-icon',
      'image/vnd.microsoft.icon',
    ],
  },
  hooks: {
    beforeValidate: [
      ({ data, req }) => {
        const file = req?.file;
        if (file) {
          if (file.mimetype && !ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
            throw new Error(
              'Chỉ hỗ trợ tệp hình ảnh định dạng JPEG, PNG, WebP, AVIF hoặc ICO.',
            );
          }
          if (typeof file.size === 'number' && file.size > MAX_IMAGE_SIZE_BYTES) {
            throw new Error(
              'Dung lượng ảnh vượt quá giới hạn 4MB (khuyến nghị tối ưu cho Vercel Serverless).',
            );
          }
        }
        return data;
      },
    ],
  },
  fields: [
    {
      name: 'alt',
      label: 'Mô tả thay thế (Alt text)',
      type: 'text',
      required: true,
    },
  ],
};
