import type { GlobalConfig } from 'payload';
import { createRevalidateGlobalHook } from '../hooks/revalidate';
import { ensureLexicalAfterRead } from '../utils/richText';
import { createOrderedTagArrayField } from '../utils/tags';

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  access: {
    read: () => true,
  },
  label: 'Cài đặt Trang & Thông tin Cá nhân',
  hooks: {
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
  ],
};
