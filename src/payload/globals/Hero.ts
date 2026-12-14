import type { GlobalConfig } from 'payload';
import { isAdminAccess } from '../access/isAdmin';
import { createRevalidateGlobalHook } from '../hooks/revalidate';
import { ensureLexicalAfterRead } from '../utils/richText';

export const Hero: GlobalConfig = {
  slug: 'hero',
  access: {
    read: () => true,
    update: isAdminAccess,
  },
  label: 'Hero Section',
  hooks: {
    afterChange: [createRevalidateGlobalHook(['/'])],
  },
  fields: [
    {
      name: 'isAvailable',
      label: 'Đang sẵn sàng (Hiển thị trạng thái Online)',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description:
          'Bật để hiện chấm xanh Online; bỏ chọn để đổi sang màu trung tính và chấm rỗng Offline.',
      },
    },
    {
      name: 'availabilityText',
      label: 'Nhãn trạng thái sẵn sàng',
      type: 'text',
      required: false,
      defaultValue: 'Sẵn sàng thực tập · Frontend & Kỹ thuật Ứng dụng AI',
    },
    {
      name: 'headline',
      label: 'Tiêu đề chính (H1)',
      type: 'textarea',
      required: true,
      defaultValue:
        'Kỹ sư Phần mềm kiến tạo sản phẩm web xúc giác với tốc độ tăng cường bởi AI.',
      admin: {
        description: 'Nhấn Enter để xuống dòng khi hiển thị trên trang chủ.',
      },
    },
    {
      name: 'subheadline',
      label: 'Mô tả phụ (Subheadline)',
      type: 'richText',
      required: false,
      hooks: {
        afterRead: [ensureLexicalAfterRead],
      },
    },
    {
      name: 'primaryCtaLabel',
      label: 'Nhãn CTA 1 (Chính)',
      type: 'text',
      required: true,
      defaultValue: 'Hồ sơ GitHub',
    },
    {
      name: 'secondaryCtaLabel',
      label: 'Nhãn CTA 2 (Phụ)',
      type: 'text',
      required: true,
      defaultValue: 'Xem CV',
    },
    {
      name: 'tertiaryCtaLabel',
      label: 'Nhãn CTA 3 (Liên hệ)',
      type: 'text',
      required: true,
      defaultValue: 'Thông tin liên hệ',
    },
    {
      name: 'avatar',
      label: 'Ảnh đại diện',
      type: 'upload',
      relationTo: 'media',
      required: false,
    },
    {
      name: 'personalNoteTitle',
      label: 'Tiêu đề lời nhắn cá nhân',
      type: 'text',
      required: false,
      defaultValue: 'Đôi lời gửi người đọc',
    },
    {
      name: 'personalNote',
      label: 'Nội dung lời nhắn cá nhân',
      type: 'richText',
      required: false,
      hooks: {
        afterRead: [ensureLexicalAfterRead],
      },
    },
  ],
};
