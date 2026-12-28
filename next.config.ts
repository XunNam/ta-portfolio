import type { NextConfig } from 'next';
import { withPayload } from '@payloadcms/next/withPayload';

type RemotePattern = NonNullable<
  NonNullable<NextConfig['images']>['remotePatterns']
>[number];

function buildR2RemotePatterns(): RemotePattern[] {
  const patterns: RemotePattern[] = [
    {
      protocol: 'https',
      hostname: '**.r2.dev',
    },
  ];

  const publicUrl = process.env.R2_PUBLIC_URL?.trim();
  if (publicUrl) {
    try {
      const parsed = new URL(publicUrl);
      const protocol = parsed.protocol === 'http:' ? 'http' : 'https';
      patterns.push({
        protocol,
        hostname: parsed.hostname,
        ...(parsed.port ? { port: parsed.port } : {}),
      });
    } catch {
      // Bỏ qua nếu R2_PUBLIC_URL chưa đúng định dạng URL
    }
  }

  return patterns;
}

const nextConfig: NextConfig = {
  // Các gói có bản build riêng cho workerd.
  serverExternalPackages: ['jose', 'pg-cloudflare'],
  images: {
    // Serve portfolio images directly while the bundled optimizer is affected by GHSA-2464-fhr4-w9xw.
    unoptimized: true,
    remotePatterns: buildR2RemotePatterns(),
  },
  async headers() {
    const securityHeaders = [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      {
        key: 'Permissions-Policy',
        value: 'camera=(), microphone=(), geolocation=()',
      },
      // Bản thử không để máy tìm kiếm lập chỉ mục (đặt SITE_NOINDEX=true lúc build).
      ...(process.env.SITE_NOINDEX === 'true'
        ? [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }]
        : []),
      ...(process.env.NODE_ENV === 'production'
        ? [
            {
              key: 'Strict-Transport-Security',
              value: 'max-age=31536000; includeSubDomains',
            },
          ]
        : []),
    ];

    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ];
  },
};

export default withPayload(nextConfig, { devBundleServerPackages: false });
