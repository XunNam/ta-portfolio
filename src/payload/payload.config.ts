import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mongooseAdapter } from '@payloadcms/db-mongodb';
import {
  FixedToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical';
import { s3Storage } from '@payloadcms/storage-s3';
import { buildConfig } from 'payload';
import sharp from 'sharp';

import { buildR2PublicUrl, getR2Config, isR2Configured } from '../lib/r2';
import { getAllowedOrigins } from '../lib/url';
import { Documents } from './collections/Documents';
import { Experiences } from './collections/Experiences';
import { Media } from './collections/Media';
import { Projects } from './collections/Projects';
import { R2FileMeta } from './collections/R2FileMeta';
import { Users } from './collections/Users';
import { CV } from './globals/CV';
import { Hero } from './globals/Hero';
import { SiteSettings } from './globals/SiteSettings';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

const r2Config = getR2Config();
const r2Enabled = isR2Configured();
const allowedOrigins = getAllowedOrigins();

const INSECURE_PLACEHOLDER_SECRETS = new Set([
  'dev-placeholder-secret-change-in-env',
  'replace-with-a-strong-random-secret-at-least-32-chars',
]);

function resolvePayloadSecret(): string {
  const raw = (process.env.PAYLOAD_SECRET ?? '').trim();
  const isPlaceholder = INSECURE_PLACEHOLDER_SECRETS.has(raw);
  const isStrong = raw.length >= 32 && !isPlaceholder;

  if (isStrong) {
    return raw;
  }

  const isProdRuntime =
    process.env.NODE_ENV === 'production' &&
    process.env.NEXT_PHASE !== 'phase-production-build';

  if (isProdRuntime) {
    throw new Error(
      '[Security] Thiếu hoặc cấu hình yếu biến môi trường PAYLOAD_SECRET (yêu cầu chuỗi ngẫu nhiên >= 32 ký tự trong môi trường production).',
    );
  }

  if (raw && !isPlaceholder) {
    return raw;
  }

  return crypto.randomBytes(32).toString('hex');
}

function makeR2FileURL(defaultPrefix: string) {
  return ({
    filename: file,
    prefix,
  }: {
    filename: string;
    prefix?: string;
  }) => {
    const cleanPrefix = (prefix ?? defaultPrefix).replace(/^\/+|\/+$/g, '');
    const key = cleanPrefix ? `${cleanPrefix}/${file}` : file;
    return buildR2PublicUrl(key);
  };
}

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    components: {
      afterNavLinks: ['@/components/admin/R2NavLink#R2NavLink'],
      views: {
        createFirstUser: {
          Component: '@/components/admin/FirstAdminSetupView#FirstAdminSetupView',
        },
        logout: {
          Component: '@/components/admin/AdminLogoutView#AdminLogoutView',
        },
        r2Files: {
          Component: '@/components/admin/R2FileManagerView#R2FileManagerView',
          path: '/r2-files',
          meta: {
            title: 'Quản lý Tệp R2',
          },
        },
      },
    },
  },
  collections: [Users, Media, Documents, Experiences, Projects, R2FileMeta],
  globals: [Hero, SiteSettings, CV],
  cors: allowedOrigins,
  csrf: allowedOrigins,
  editor: lexicalEditor({
    features: ({ defaultFeatures }) => [
      ...defaultFeatures,
      FixedToolbarFeature(),
    ],
  }),
  secret: resolvePayloadSecret(),
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: mongooseAdapter({
    url: process.env.DATABASE_URI || '',
  }),
  sharp,
  plugins: [
    s3Storage({
      enabled: r2Enabled,
      clientUploads: false,
      alwaysInsertFields: true,
      bucket: r2Config.bucket || 'ta-portfolio-assets',
      config: {
        endpoint: r2Config.endpoint || 'https://example.r2.cloudflarestorage.com',
        region: 'auto',
        forcePathStyle: true,
        credentials: {
          accessKeyId: r2Config.accessKeyId || 'placeholder',
          secretAccessKey: r2Config.secretAccessKey || 'placeholder',
        },
      },
      collections: {
        media: {
          prefix: 'media',
          disableLocalStorage: true,
          disablePayloadAccessControl: true,
          generateFileURL: makeR2FileURL('media'),
        },
        documents: {
          prefix: 'documents',
          disableLocalStorage: true,
          disablePayloadAccessControl: true,
          generateFileURL: makeR2FileURL('documents'),
        },
      },
    }),
  ],
});
