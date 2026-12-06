import { execSync } from 'node:child_process';

/**
 * The commit this build was made from, so "view source" links open the exact code that is
 * running — on a preview branch as well as after merge. Vercel provides the SHA; local builds
 * ask git; anything else falls back to main.
 */
function sourceRef() {
  if (process.env.VERCEL_GIT_COMMIT_SHA) return process.env.VERCEL_GIT_COMMIT_SHA;
  try {
    return execSync('git rev-parse HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return 'main';
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  env: {
    NEXT_PUBLIC_SOURCE_REF: sourceRef(),
    // owner-review notes ("to confirm: start date…") show on previews and local builds only
    NEXT_PUBLIC_REVIEW_NOTES: process.env.VERCEL_ENV === 'production' ? '0' : '1',
  },
  async redirects() {
    return [
      { source: '/projects', destination: '/work', permanent: true },
      { source: '/dolly', destination: '/work/dolly', permanent: true },
      { source: '/links', destination: '/contact', permanent: true },
      { source: '/credentials', destination: '/proof', permanent: true },
      { source: '/vault', destination: '/proof', permanent: true },
      { source: '/rabbit-hole', destination: '/lab', permanent: true },
    ];
  },
};

export default nextConfig;
