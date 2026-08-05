/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      { source: '/work', destination: '/projects', permanent: true },
      { source: '/dolly', destination: '/projects#dolly', permanent: true },
      { source: '/story', destination: '/#achievements', permanent: true },
      { source: '/links', destination: '/contact', permanent: true },
    ];
  },
};

export default nextConfig;
