import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Keep server-only packages working cleanly in Node runtime route handlers.
  serverExternalPackages: ['sanitize-html'],
};

export default nextConfig;
