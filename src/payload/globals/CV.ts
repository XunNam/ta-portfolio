import type { GlobalConfig } from 'payload';
import { createRevalidateGlobalHook } from '../hooks/revalidate';

export const CV: GlobalConfig = {
  slug: 'cv',
  access: {
    read: () => true,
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
      type: 'textarea',
      required: false,
      defaultValue:
        'Xem trực tuyến hoặc tải về bản PDF mới nhất của Bùi Thế Anh — lưu trữ trực tiếp trên Cloudflare R2.',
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
