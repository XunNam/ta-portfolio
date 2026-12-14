import type { Access } from 'payload';

/**
 * Kiểm tra người dùng hiện tại có thuộc collection quản trị `users` hay không.
 */
export function isAdminUser(user: unknown): boolean {
  return Boolean(
    user &&
      typeof user === 'object' &&
      'collection' in user &&
      (user as { collection?: unknown }).collection === 'users',
  );
}

/**
 * Quy tắc Access Control cho Collection/Global: chỉ cho phép tài khoản quản trị (`users`).
 */
export const isAdminAccess: Access = ({ req }) => isAdminUser(req.user);

/**
 * Quy tắc truy cập trang quản trị `/admin`.
 */
export const isAdminPanelAccess = ({
  req,
}: {
  req: { user?: unknown };
}): boolean => isAdminUser(req.user);
