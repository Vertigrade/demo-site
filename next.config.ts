import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  /**
   * Development servers block "cross-origin" dev resources by default.
   * Reaching the app through 127.0.0.1 (as Playwright and many local setups do)
   * must not silently prevent the client runtime from loading, otherwise
   * `npm run dev` renders markup with no event handlers. Production is unaffected.
   */
  allowedDevOrigins: ['localhost', '127.0.0.1'],
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      ],
    }];
  },
};

export default nextConfig;
