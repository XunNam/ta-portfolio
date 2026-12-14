import type { CollectionConfig } from 'payload';
import { isAdminAccess } from '../access/isAdmin';

export const R2FileMeta: CollectionConfig = {
  slug: 'r2-file-meta',
  access: {
    read: isAdminAccess,
    create: isAdminAccess,
    update: isAdminAccess,
    delete: isAdminAccess,
  },
  admin: {
    useAsTitle: 'r2Key',
    defaultColumns: ['r2Key', 'description', 'updatedAt'],
  },
  labels: {
    singular: 'Mô tả tệp R2',
    plural: 'Mô tả tệp R2',
  },
  fields: [
    {
      name: 'r2Key',
      label: 'Object Key trên R2 Bucket',
      type: 'text',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'description',
      label: 'Mô tả tệp (tiếng Việt)',
      type: 'textarea',
      required: false,
    },
  ],
};
