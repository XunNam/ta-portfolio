import type { GlobalConfig } from 'payload';
import { isAdminAccess } from '../access/isAdmin';
import { createRevalidateGlobalHook } from '../hooks/revalidate';
import { ensureLexicalAfterRead } from '../utils/richText';

export const CV: GlobalConfig = {
  slug: 'cv',
  access: {
    read: () => true,
    update: isAdminAccess,
  },
  label: 'Hồ sơ CV (PDF)',
  hooks: {
    afterChange: [createRevalidateGlobalHook(['/cv', '/'])],
  },
  fields: [
    {
      name: 'pageTitle',
      label: 'Tiêu đề trang CV',
      type: 'text',
      required: true,
      defaultValue: 'Hồ sơ năng lực (CV)',
    },
    {
      name: 'pageSubtitle',
      label: 'Mô tả ngắn trang CV',
      type: 'richText',
      required: false,
      hooks: {
        afterRead: [ensureLexicalAfterRead],
      },
    },
    {
      name: 'pdfDocument',
      label: 'Tệp PDF CV',
      type: 'upload',
      relationTo: 'documents',
      required: false,
      admin: {
        description:
          'Chọn hoặc tải lên tệp PDF (<= 4MB). Có thể gỡ chọn để ẩn CV khỏi trang công khai.',
      },
    },
  ],
};
