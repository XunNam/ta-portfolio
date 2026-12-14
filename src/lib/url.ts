const SAFE_HREF_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:']);
const SAFE_HTTP_PROTOCOLS = new Set(['http:', 'https:']);

/**
 * Làm sạch URL cho thẻ `<a>` nhằm ngăn chặn các scheme nguy hiểm (javascript:, data:, vbscript:...).
 * Cho phép đường dẫn nội bộ dạng `/path` (không cho `//`), hash `#...`, và http/https/mailto/tel.
 */
export function sanitizeHref(
  rawUrl: string | undefined | null,
  fallback = '#',
): string {
  if (typeof rawUrl !== 'string') return fallback;
  const trimmed = rawUrl.trim();
  if (!trimmed) return fallback;

  if (trimmed.startsWith('#')) {
    return trimmed;
  }

  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (SAFE_HREF_PROTOCOLS.has(parsed.protocol)) {
      return trimmed;
    }
  } catch {
    // Bỏ qua URL không hợp lệ
  }

  return fallback;
}

/**
 * Làm sạch URL cho tài nguyên HTTP/HTTPS hoặc đường dẫn nội bộ bắt đầu bằng `/`.
 * Trả về `undefined` nếu URL không hợp lệ hoặc sử dụng protocol nguy hiểm.
 */
export function sanitizeHttpUrl(
  rawUrl: string | undefined | null,
): string | undefined {
  if (typeof rawUrl !== 'string') return undefined;
  const trimmed = rawUrl.trim();
  if (!trimmed) return undefined;

  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (SAFE_HTTP_PROTOCOLS.has(parsed.protocol)) {
      return trimmed;
    }
  } catch {
    // Bỏ qua URL không hợp lệ
  }

  return undefined;
}

function tryNormalizeOrigin(raw: string | undefined, defaultHttps = false): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;

  const candidate =
    defaultHttps && !/^https?:\/\//i.test(trimmed) ? `https://${trimmed}` : trimmed;

  try {
    const url = new URL(candidate);
    return SAFE_HTTP_PROTOCOLS.has(url.protocol) ? url.origin : null;
  } catch {
    return null;
  }
}

/**
 * Tổng hợp danh sách Origin hợp lệ cho CSRF/CORS từ các biến môi trường triển khai.
 */
export function getAllowedOrigins(): string[] {
  const origins = new Set<string>();

  const siteOrigin = tryNormalizeOrigin(process.env.NEXT_PUBLIC_SITE_URL);
  if (siteOrigin) origins.add(siteOrigin);

  const prodVercelOrigin = tryNormalizeOrigin(
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    true,
  );
  if (prodVercelOrigin) origins.add(prodVercelOrigin);

  const vercelOrigin = tryNormalizeOrigin(process.env.VERCEL_URL, true);
  if (vercelOrigin) origins.add(vercelOrigin);

  if (process.env.NODE_ENV !== 'production') {
    origins.add('http://localhost:3000');
    origins.add('http://127.0.0.1:3000');
  }

  return Array.from(origins);
}
