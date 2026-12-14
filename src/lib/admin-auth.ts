import config from '@payload-config';
import { NextResponse } from 'next/server';
import { getPayload, type Payload, type TypedUser } from 'payload';

import { getAllowedOrigins } from '@/lib/url';
import { isAdminUser } from '@/payload/access/isAdmin';

export const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate',
} as const;

export type AdminAuthResult =
  | { ok: true; payload: Payload; user: TypedUser }
  | { ok: false; response: NextResponse };

function forbiddenOriginResponse(): NextResponse {
  return NextResponse.json(
    { error: 'Yêu cầu bị từ chối do không hợp lệ nguồn gốc (CSRF).' },
    { status: 403, headers: NO_STORE_HEADERS },
  );
}

/**
 * Bảo vệ các route API ghi dữ liệu khỏi tấn công CSRF cross-site.
 */
export function verifyMutationOrigin(request: Request): NextResponse | null {
  const allowed = new Set(getAllowedOrigins());
  const fetchSite = request.headers.get('sec-fetch-site');
  if (fetchSite === 'cross-site') return forbiddenOriginResponse();

  const origin = request.headers.get('origin');
  if (origin !== null) {
    return allowed.has(origin) ? null : forbiddenOriginResponse();
  }

  const referer = request.headers.get('referer');
  if (referer !== null) {
    try {
      return allowed.has(new URL(referer).origin) ? null : forbiddenOriginResponse();
    } catch {
      return forbiddenOriginResponse();
    }
  }

  if (fetchSite === 'same-origin') return null;
  // CLI clients can use explicit credentials without browser cookies.
  return fetchSite === null && !request.headers.has('cookie') ? null : forbiddenOriginResponse();
}

/**
 * Kiểm tra tính hợp lệ của object key trên Cloudflare R2 (ngăn path traversal & ký tự điều khiển).
 */
export function validateR2ObjectKey(key: string): string | null {
  if (!key) {
    return 'Khóa tệp R2 không được để trống.';
  }
  if (key.length > 512) {
    return 'Khóa tệp R2 không được vượt quá 512 ký tự.';
  }
  if (/[\x00-\x1f\x7f]/.test(key)) {
    return 'Khóa tệp R2 chứa ký tự điều khiển không hợp lệ.';
  }
  if (key.startsWith('/') || key.endsWith('/') || key.includes('\\')) {
    return 'Khóa tệp R2 không hợp lệ.';
  }
  const segments = key.split('/');
  if (segments.some((seg) => seg === '' || seg === '.' || seg === '..')) {
    return 'Khóa tệp R2 chứa phân đoạn đường dẫn không hợp lệ.';
  }
  return null;
}

/**
 * Xác thực tài khoản Quản trị Payload CMS (và tùy chọn kiểm tra CSRF Same-Origin).
 */
export async function requireAuthenticatedAdmin(
  request: Request,
  options?: { requireSameOrigin?: boolean },
): Promise<AdminAuthResult> {
  if (options?.requireSameOrigin) {
    const csrfError = verifyMutationOrigin(request);
    if (csrfError) {
      return { ok: false, response: csrfError };
    }
  }

  try {
    const payload = await getPayload({ config });
    const { user, permissions } = await payload.auth({ headers: request.headers });
    if (!user) {
      return {
        ok: false,
        response: NextResponse.json(
          { error: 'Bạn cần đăng nhập tài khoản Quản trị (/admin) để truy cập.' },
          { status: 401, headers: NO_STORE_HEADERS },
        ),
      };
    }
    if (!isAdminUser(user) || !permissions.canAccessAdmin) {
      return {
        ok: false,
        response: NextResponse.json(
          { error: 'Tài khoản này không có quyền quản trị.' },
          { status: 403, headers: NO_STORE_HEADERS },
        ),
      };
    }
    return { ok: true, payload, user };
  } catch (error) {
    console.error('[Admin Auth] Lỗi xác thực Payload:', error);
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Không thể kết nối hệ thống xác thực CMS.' },
        { status: 500, headers: NO_STORE_HEADERS },
      ),
    };
  }
}
