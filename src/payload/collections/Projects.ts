import type { CollectionConfig } from 'payload';
import { isAdminAccess, isAdminUser } from '../access/isAdmin';
import {
  createRevalidateCollectionHook,
  createRevalidateDeleteHook,
} from '../hooks/revalidate';
import { ensureLexicalAfterRead } from '../utils/richText';
import { createOrderedTagArrayField } from '../utils/tags';
import { previewImageFields, updatePreviewImage } from '../hooks/previewImage';

export const Projects: CollectionConfig = {
  slug: 'projects',
  access: {
    read: ({ req }) => {
      if (isAdminUser(req.user)) return true;
      return {
        status: {
          equals: 'published',
        },
      };
    },
    create: isAdminAccess,
    update: isAdminAccess,
    delete: isAdminAccess,
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'year', 'featured', 'status', 'sortOrder'],
  },
  labels: {
    singular: 'Dự án',
    plural: 'Dự án',
  },
  hooks: {
    beforeChange: [
      ({ data, originalDoc, req }) => updatePreviewImage({
        data,
        original: originalDoc,
        source: data.liveUrl === undefined ? originalDoc?.liveUrl : data.liveUrl,
        sourceChanged: data.liveUrl !== undefined && data.liveUrl !== originalDoc?.liveUrl,
        alt: `Ảnh chụp dự án ${data.title ?? originalDoc?.title ?? ''}`.trim(),
        req,
      }),
    ],
    afterChange: [
      createRevalidateCollectionHook((doc) => {
        const slug = typeof doc?.slug === 'string' ? doc.slug : '';
        return slug ? ['/', `/projects/${slug}`] : ['/'];
      }),
    ],
    afterDelete: [
      createRevalidateDeleteHook((doc) => {
        const slug = typeof doc?.slug === 'string' ? doc.slug : '';
        return slug ? ['/', `/projects/${slug}`] : ['/'];
      }),
    ],
  },
  fields: [
    {
      name: 'slug',
      label: 'Đường dẫn (Slug)',
      type: 'text',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'title',
      label: 'Tên dự án',
      type: 'text',
      required: true,
    },
    {
      name: 'summary',
      label: 'Tóm tắt dự án',
      type: 'richText',
      required: true,
      hooks: {
        afterRead: [ensureLexicalAfterRead],
      },
    },
    {
      name: 'status',
      label: 'Trạng thái',
      type: 'select',
      defaultValue: 'published',
      options: [
        { label: 'Bản nháp (Draft)', value: 'draft' },
        { label: 'Công khai (Published)', value: 'published' },
      ],
      required: true,
    },
    {
      name: 'featured',
      label: 'Dự án nổi bật (Featured)',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'sortOrder',
      label: 'Thứ tự sắp xếp',
      type: 'number',
      defaultValue: 0,
      required: false,
    },
    {
      name: 'role',
      label: 'Vai trò đảm nhận',
      type: 'text',
      required: true,
    },
    {
      name: 'year',
      label: 'Năm thực hiện',
      type: 'text',
      required: true,
    },
    {
      name: 'liveUrl',
      label: 'Liên kết Live Demo',
      type: 'text',
      required: false,
    },
    {
      name: 'githubUrl',
      label: 'Liên kết GitHub',
      type: 'text',
      required: false,
    },
    {
      name: 'coverImage',
      label: 'Ảnh bìa dự án',
      type: 'upload',
      relationTo: 'media',
      required: false,
    },
    ...previewImageFields(),
    {
      name: 'gallery',
      label: 'Thư viện ảnh bổ sung',
      type: 'array',
      required: false,
      fields: [
        {
          name: 'image',
          label: 'Hình ảnh',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
        {
          name: 'caption',
          label: 'Chú thích',
          type: 'text',
          required: false,
        },
      ],
    },
    createOrderedTagArrayField({
      name: 'techStack',
      label: 'Công nghệ sử dụng',
      singularLabel: 'Công nghệ',
      pluralLabel: 'Công nghệ',
    }),
    createOrderedTagArrayField({
      name: 'aiTools',
      label: 'Công cụ AI sử dụng',
      singularLabel: 'Công cụ AI',
      pluralLabel: 'Công cụ AI',
    }),
    {
      name: 'problem',
      label: 'Bài toán & Bối cảnh (Problem)',
      type: 'richText',
      required: true,
      hooks: {
        afterRead: [ensureLexicalAfterRead],
      },
    },
    {
      name: 'solution',
      label: 'Giải pháp & Kiến trúc (Solution)',
      type: 'richText',
      required: true,
      hooks: {
        afterRead: [ensureLexicalAfterRead],
      },
    },
    {
      name: 'aiWorkflowNote',
      label: 'Ghi chú quy trình AI Workflow',
      type: 'richText',
      required: false,
      hooks: {
        afterRead: [ensureLexicalAfterRead],
      },
    },
  ],
};
