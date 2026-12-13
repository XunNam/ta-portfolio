import type { CollectionConfig } from 'payload';

export const R2FileMeta: CollectionConfig = {
  slug: 'r2-file-meta',
  access: {
    read: ({ req }) => Boolean(req.user),
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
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
