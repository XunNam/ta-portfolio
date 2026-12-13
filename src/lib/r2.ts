import { S3Client } from '@aws-sdk/client-s3';

export interface R2Config {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
  endpoint: string;
  publicUrl: string;
}

let cachedR2Client: S3Client | null = null;
let cachedEndpoint = '';
let cachedAccessKey = '';

function stripTrailingSlash(value: string): string {
  return value.replace(/\/+$/, '');
}

export function getR2Config(): R2Config {
  return {
    accountId: (process.env.R2_ACCOUNT_ID ?? '').trim(),
    accessKeyId: (process.env.R2_ACCESS_KEY_ID ?? '').trim(),
    secretAccessKey: (process.env.R2_SECRET_ACCESS_KEY ?? '').trim(),
    bucket: (process.env.R2_BUCKET ?? '').trim(),
    endpoint: stripTrailingSlash((process.env.R2_ENDPOINT ?? '').trim()),
    publicUrl: stripTrailingSlash((process.env.R2_PUBLIC_URL ?? '').trim()),
  };
}

export function isR2Configured(): boolean {
  const cfg = getR2Config();
  return Boolean(cfg.bucket && cfg.endpoint && cfg.accessKeyId && cfg.secretAccessKey);
}

export function getR2Client(): S3Client {
  const cfg = getR2Config();
  if (!cfg.bucket || !cfg.endpoint || !cfg.accessKeyId || !cfg.secretAccessKey) {
    throw new Error(
      'Thiếu biến môi trường Cloudflare R2 (R2_BUCKET, R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY).',
    );
  }

  if (
    cachedR2Client &&
    cachedEndpoint === cfg.endpoint &&
    cachedAccessKey === cfg.accessKeyId
  ) {
    return cachedR2Client;
  }

  cachedEndpoint = cfg.endpoint;
  cachedAccessKey = cfg.accessKeyId;
  cachedR2Client = new S3Client({
    region: 'auto',
    endpoint: cfg.endpoint,
    forcePathStyle: true,
    credentials: {
      accessKeyId: cfg.accessKeyId,
      secretAccessKey: cfg.secretAccessKey,
    },
  });

  return cachedR2Client;
}

export function buildR2PublicUrl(key: string): string {
  const { publicUrl } = getR2Config();
  const cleanKey = key.replace(/^\/+/, '');
  const encodedPath = cleanKey
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');

  if (!publicUrl) {
    return `/${encodedPath}`;
  }

  return `${publicUrl}/${encodedPath}`;
}
