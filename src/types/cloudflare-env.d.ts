import type { sqliteD1Adapter } from '@payloadcms/db-d1-sqlite';
import type { r2Storage } from '@payloadcms/storage-r2';

declare global {
  interface CloudflareEnv {
    D1: Parameters<typeof sqliteD1Adapter>[0]['binding'];
    R2: Parameters<typeof r2Storage>[0]['bucket'];
  }
}
