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
  images: {
    unoptimized: false,
    remotePatterns: buildR2RemotePatterns(),
  },
};

export default withPayload(nextConfig);
