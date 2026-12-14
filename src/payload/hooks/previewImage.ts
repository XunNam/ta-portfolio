import { randomUUID } from 'node:crypto';
import { isIP } from 'node:net';
import { APIError, type Field, type PayloadRequest } from 'payload';
import sharp from 'sharp';
import { isR2Configured } from '../../lib/r2';

export const previewImageFields = (): Field[] => [
  {
    name: 'autoPreviewImage',
    type: 'checkbox',
    label: 'Tự chụp ảnh từ trang web',
    defaultValue: false,
    admin: {
      description: 'Chụp 1200 × 630 px từ đầu trang khi lưu. Bỏ chọn để dùng ảnh tùy chỉnh.',
    },
  },
  {
    name: 'refreshPreviewImage',
    type: 'checkbox',
    label: 'Chụp lại ảnh khi lưu',
    defaultValue: false,
    admin: {
      condition: (data) => data.autoPreviewImage === true,
    },
  },
  {
    name: 'generatedPreviewImage',
    type: 'upload',
    label: 'Ảnh đã chụp',
    relationTo: 'media',
    admin: {
      readOnly: true,
      condition: (data) => data.autoPreviewImage === true,
    },
    access: {
      create: () => false,
      update: () => false,
    },
  },
];

function captureUrl(value: unknown): URL {
  try {
    if (typeof value !== 'string') throw new Error();
    const url = new URL(value);
    const host = url.hostname.replace(/\.$/, '');
    if (
      url.protocol === 'https:' && !url.username && !url.password && !url.port &&
      host.includes('.') && !isIP(host) &&
      !/\.(localhost|local|internal|test|invalid|home\.arpa)$/.test(host)
    ) {
      url.hash = '';
      return url;
    }
  } catch {
    // Show the same validation message for malformed and unsupported URLs.
  }
  throw new APIError('Để tự chụp ảnh, hãy dùng URL HTTPS công khai.', 400, null, true);
}

export async function updatePreviewImage({
  data,
  original,
  source,
  sourceChanged = false,
  alt,
  req,
}: {
  data: Record<string, unknown>;
  original?: Record<string, unknown>;
  source: unknown;
  sourceChanged?: boolean;
  alt: string;
  req: PayloadRequest;
}) {
  const refresh = data.refreshPreviewImage === true;
  data.refreshPreviewImage = false;
  if ((data.autoPreviewImage ?? original?.autoPreviewImage) !== true) return data;

  const url = captureUrl(source);
  if (!refresh && !sourceChanged && original?.autoPreviewImage && original.generatedPreviewImage) {
    return data;
  }

  const accountId = process.env.CLOUDFLARE_BROWSER_RUN_ACCOUNT_ID?.trim() || process.env.R2_ACCOUNT_ID?.trim();
  const token = process.env.CLOUDFLARE_BROWSER_RUN_TOKEN?.trim();
  if (!accountId || !token || !isR2Configured()) {
    throw new APIError('Cần cấu hình Cloudflare Browser Run và R2 để tự chụp ảnh.', 400, null, true);
  }

  const previousFile = req.file;
  try {
    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/browser-rendering/screenshot?cacheTTL=0`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: url.href,
          viewport: { width: 1200, height: 630, deviceScaleFactor: 1 },
          screenshotOptions: { fullPage: false, type: 'jpeg', quality: 85 },
          gotoOptions: { waitUntil: 'networkidle2', timeout: 12000 },
        }),
        cache: 'no-store',
        signal: AbortSignal.timeout(20000),
      },
    );
    if (!response.ok) throw new Error(`Browser Run HTTP ${response.status}`);
    const buffer = Buffer.from(await response.arrayBuffer());
    const image = await sharp(buffer).metadata();
    if (image.format !== 'jpeg' || image.width !== 1200 || image.height !== 630) {
      throw new Error('Unexpected screenshot format or dimensions');
    }

    const media = await req.payload.create({
      collection: 'media',
      req,
      data: { alt },
      file: {
        data: buffer,
        mimetype: 'image/jpeg',
        name: `preview-${randomUUID()}.jpg`,
        size: buffer.length,
      },
    });
    data.generatedPreviewImage = media.id;
    return data;
  } catch (error) {
    req.payload.logger.warn({ err: error }, 'Preview image generation failed');
    throw new APIError(
      'Không thể tạo ảnh preview. Hãy thử lưu lại hoặc bỏ chọn tự chụp để dùng ảnh tùy chỉnh.',
      502,
      null,
      true,
    );
  } finally {
    req.file = previousFile;
  }
}
