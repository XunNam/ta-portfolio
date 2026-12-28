const RESIZE_WIDTHS = [480, 960, 1440];
const RESIZABLE_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

function getPublicBaseUrl(): string {
  return (process.env.R2_PUBLIC_URL ?? '').trim().replace(/\/+$/, '');
}

export function buildR2PublicUrl(key: string): string {
  const publicUrl = getPublicBaseUrl();
  const encodedPath = key
    .replace(/^\/+/, '')
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');

  return publicUrl ? `${publicUrl}/${encodedPath}` : `/${encodedPath}`;
}

/**
 * Các cỡ ảnh cho `srcset`, do Cloudflare Images thu nhỏ khi được yêu cầu (`/cdn-cgi/image/`).
 * Chỉ bật khi tên miền của R2_PUBLIC_URL nằm trên zone đã bật Image Transformations.
 */
export function buildImageVariants(
  url: string,
  width: number,
  mimeType?: string,
): { url: string; width: number }[] {
  if (process.env.IMAGE_TRANSFORMATIONS !== 'true') return [];
  if (!mimeType || !RESIZABLE_MIME_TYPES.has(mimeType) || width <= 0) return [];

  const publicUrl = getPublicBaseUrl();
  if (!publicUrl || !url.startsWith(`${publicUrl}/`)) return [];

  const { origin, pathname } = new URL(url);
  const maxWidth = Math.min(width, RESIZE_WIDTHS[RESIZE_WIDTHS.length - 1]);
  const widths = [...RESIZE_WIDTHS.filter((value) => value < maxWidth), maxWidth];

  return widths.map((value) => ({
    url: `${origin}/cdn-cgi/image/width=${value},quality=78,format=auto${pathname}`,
    width: value,
  }));
}
