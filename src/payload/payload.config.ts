import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getCloudflareContext, type CloudflareContext } from '@opennextjs/cloudflare';
import { sqliteD1Adapter } from '@payloadcms/db-d1-sqlite';
import {
  FixedToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical';
import { r2Storage } from '@payloadcms/storage-r2';
import { buildConfig, type PayloadLogger } from 'payload';

import { buildR2PublicUrl } from '../lib/r2';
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

// Trong Worker, OpenNext cấp binding; ngoài Worker (next dev/build, CLI, script) lấy từ wrangler.
async function getCloudflare(): Promise<CloudflareContext> {
  if (typeof navigator !== 'undefined' && navigator.userAgent === 'Cloudflare-Workers') {
    return getCloudflareContext({ async: true });
  }

  // Ghép tên gói lúc chạy để bundler không đưa wrangler vào Worker.
  const { getPlatformProxy } = await import(
    /* webpackIgnore: true */ `${'__wrangler'.replaceAll('_', '')}`
  );
  return getPlatformProxy({
    environment: process.env.CLOUDFLARE_ENV,
    // next build chạy nhiều tiến trình song song: dùng D1 trong bộ nhớ để không tranh khóa SQLite.
    persist: process.env.NEXT_PHASE !== 'phase-production-build',
    remoteBindings: process.env.PAYLOAD_CLOUDFLARE_REMOTE === 'true',
  });
}

// Logger mặc định (pino) không chạy được trên Workers.
function createConsoleLogger(): PayloadLogger {
  const write =
    (level: string, fn: typeof console.log) => (objOrMsg: unknown, msg?: string) => {
      if (typeof objOrMsg === 'string') {
        fn(JSON.stringify({ level, msg: objOrMsg }));
        return;
      }
      const { err, ...rest } = (objOrMsg ?? {}) as Record<string, unknown>;
      const error = err instanceof Error ? { message: err.message, stack: err.stack } : err;
      fn(JSON.stringify({ level, ...rest, err: error, msg: msg ?? rest.msg }));
    };

  return {
    level: 'info',
    trace: () => {},
    debug: () => {},
    info: write('info', console.log),
    warn: write('warn', console.warn),
    error: write('error', console.error),
    fatal: write('fatal', console.error),
    silent: () => {},
  } as unknown as PayloadLogger;
}

const cloudflare = await getCloudflare();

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
  // Workers chỉ cho PBKDF2 tối đa 100.000 vòng.
  auth: {
    passwordHashIterations: 100000,
  },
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
    // Không tự sinh payload-types.ts: mã dự án dùng kiểu riêng trong src/types.
    autoGenerate: false,
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: sqliteD1Adapter({
    binding: cloudflare.env.D1,
    // ID dạng chuỗi, giống cách mã frontend đang đọc.
    idType: 'uuid',
    // Lược đồ chỉ đổi qua migration (`npm run payload migrate:create`).
    push: false,
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  logger: process.env.NODE_ENV === 'production' ? createConsoleLogger() : undefined,
  plugins: [
    r2Storage({
      bucket: cloudflare.env.R2,
      collections: {
        media: {
          prefix: 'media',
          disablePayloadAccessControl: true,
          generateFileURL: makeR2FileURL('media'),
        },
        documents: {
          prefix: 'documents',
          disablePayloadAccessControl: true,
          generateFileURL: makeR2FileURL('documents'),
        },
      },
    }),
  ],
});
