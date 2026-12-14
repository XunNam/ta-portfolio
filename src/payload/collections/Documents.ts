import type { CollectionConfig } from 'payload';
import { isAdminAccess } from '../access/isAdmin';
import {
  createRevalidateCollectionHook,
  createRevalidateDeleteHook,
} from '../hooks/revalidate';

const MAX_PDF_SIZE_BYTES = 4 * 1024 * 1024; // 4MB tối ưu cho Vercel Serverless

export const Documents: CollectionConfig = {
  slug: 'documents',
  access: {
    read: () => true,
    create: isAdminAccess,
    update: isAdminAccess,
    delete: isAdminAccess,
  },
  admin: {
    useAsTitle: 'filename',
  },
  labels: {
    singular: 'Tài liệu PDF (R2)',
    plural: 'Tài liệu PDF (R2)',
  },
  upload: {
    disableLocalStorage: true,
    mimeTypes: ['application/pdf'],
  },
  hooks: {
    beforeValidate: [
      ({ data, req }) => {
        const file = req?.file;
        if (file) {
          if (file.mimetype && file.mimetype !== 'application/pdf') {
            throw new Error('Chỉ cho phép tải lên tệp định dạng PDF (application/pdf).');
          }
          if (typeof file.size === 'number' && file.size > MAX_PDF_SIZE_BYTES) {
            throw new Error(
              'Dung lượng tệp PDF vượt quá giới hạn 4MB trên Vercel Serverless.',
            );
          }
        }
        return data;
      },
    ],
    afterChange: [createRevalidateCollectionHook(() => ['/cv', '/'])],
    afterDelete: [createRevalidateDeleteHook(() => ['/cv', '/'])],
  },
  fields: [
    {
      name: 'title',
      label: 'Tiêu đề tài liệu',
      type: 'text',
      required: false,
    },
  ],
};
