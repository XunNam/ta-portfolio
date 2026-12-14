import { Forbidden, type CollectionConfig } from 'payload';
import { isAdminAccess, isAdminPanelAccess, isAdminUser } from '../access/isAdmin';

export const Users: CollectionConfig = {
  slug: 'users',
  auth: {
    cookies: {
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Lax',
    },
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000,
  },
  access: {
    admin: isAdminPanelAccess,
    read: isAdminAccess,
    create: isAdminAccess,
    update: isAdminAccess,
    delete: isAdminAccess,
    unlock: isAdminAccess,
  },
  hooks: {
    beforeOperation: [
      ({ operation, req }) => {
        if (operation !== 'create' || isAdminUser(req.user)) return;
        // The built-in first-registration operation creates the user with overrideAccess.
        if (req.payloadAPI === 'local' && req.context.provisionFirstAdmin === true) return;
        throw new Forbidden(req.t);
      },
    ],
  },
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
