import type { CollectionConfig } from 'payload';
import { isAdminAccess, isAdminUser } from '../access/isAdmin';
import {
  createRevalidateCollectionHook,
  createRevalidateDeleteHook,
} from '../hooks/revalidate';
import { ensureLexicalAfterRead } from '../utils/richText';

export const Experiences: CollectionConfig = {
  slug: 'experiences',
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
    useAsTitle: 'role',
    defaultColumns: ['role', 'organization', 'startDate', 'isCurrent', 'status', 'sortOrder'],
  },
  labels: {
    singular: 'Lộ trình công việc',
    plural: 'Lộ trình công việc',
  },
  hooks: {
    afterChange: [createRevalidateCollectionHook(() => ['/'])],
    afterDelete: [createRevalidateDeleteHook(() => ['/'])],
  },
  fields: [
    {
      name: 'role',
      label: 'Vai trò / Chức danh',
      type: 'text',
      required: true,
    },
    {
      name: 'organization',
      label: 'Tổ chức / Công ty',
      type: 'text',
      required: true,
    },
    {
      name: 'startDate',
      label: 'Ngày bắt đầu (MM/YYYY)',
      type: 'text',
      required: true,
      admin: {
        description: 'Ví dụ: 06/2025',
      },
    },
    {
      name: 'endDate',
      label: 'Ngày kết thúc (MM/YYYY)',
      type: 'text',
      required: false,
      admin: {
        description: 'Để trống nếu đang làm việc ("Đến nay").',
      },
    },
    {
      name: 'isCurrent',
      label: 'Đang làm việc tại đây (hiển thị "Đến nay")',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'description',
      label: 'Mô tả ngắn công việc',
      type: 'richText',
      required: false,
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
      name: 'sortOrder',
      label: 'Thứ tự hiển thị',
      type: 'number',
      defaultValue: 0,
      required: false,
    },
  ],
};
