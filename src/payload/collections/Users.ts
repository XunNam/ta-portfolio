import type { CollectionConfig } from 'payload';

export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  admin: {
    useAsTitle: 'email',
  },
  labels: {
    singular: 'Tài khoản Quản trị',
    plural: 'Tài khoản Quản trị',
  },
  fields: [
    {
      name: 'name',
      label: 'Tên hiển thị',
      type: 'text',
      required: false,
    },
  ],
};
