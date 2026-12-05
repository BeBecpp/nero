/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async redirects() {
    return [
      { source: '/projects', destination: '/work', permanent: true },
      { source: '/projects/:slug', destination: '/work/:slug', permanent: true },
      { source: '/dolly', destination: '/work/dolly', permanent: true },
      { source: '/links', destination: '/contact', permanent: true },
      { source: '/credentials', destination: '/proof', permanent: true },
      { source: '/vault', destination: '/proof', permanent: true },
      { source: '/rabbit-hole', destination: '/lab', permanent: true },
    ];
  },
};

export default nextConfig;
