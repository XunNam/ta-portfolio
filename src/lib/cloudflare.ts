import { getCloudflareContext, type CloudflareContext } from '@opennextjs/cloudflare';

const globalForProxy = globalThis as typeof globalThis & {
  cloudflareProxy?: Promise<CloudflareContext>;
};

/** Trong Worker, OpenNext cấp binding; ngoài Worker (next dev/build, CLI, script) lấy từ wrangler. */
export async function getCloudflare(): Promise<CloudflareContext> {
  if (typeof navigator !== 'undefined' && navigator.userAgent === 'Cloudflare-Workers') {
    return getCloudflareContext({ async: true });
  }

  globalForProxy.cloudflareProxy ??= (async () => {
    // Ghép tên gói lúc chạy để bundler không đưa wrangler vào Worker.
    const { getPlatformProxy } = await import(
      /* webpackIgnore: true */ `${'__wrangler'.replaceAll('_', '')}`
    );
    const remoteConfig = process.env.PAYLOAD_WRANGLER_REMOTE_CONFIG;
    return getPlatformProxy({
      ...(remoteConfig ? { configPath: remoteConfig } : {}),
      environment: process.env.CLOUDFLARE_ENV,
      // next build chạy nhiều tiến trình song song: dùng D1 trong bộ nhớ để không tranh khóa SQLite.
      persist: process.env.NEXT_PHASE !== 'phase-production-build',
      remoteBindings: Boolean(remoteConfig),
    });
  })();

  return globalForProxy.cloudflareProxy!;
}
