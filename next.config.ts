import type { NextConfig } from 'next';

// sanitize-html pulls in htmlparser2 (ESM-only). Do not list it in
// serverExternalPackages: externalised, it is loaded with require() on Vercel
// and crashes with ERR_REQUIRE_ESM. Letting Next bundle it avoids that.
const nextConfig: NextConfig = {};

export default nextConfig;
