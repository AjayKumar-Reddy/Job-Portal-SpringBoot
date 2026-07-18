/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://api-gateway:8080'}/api/:path*`,
      },
      {
        source: '/auth/:path*',
        destination: `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://api-gateway:8080'}/auth/:path*`,
      },
      {
        source: '/oauth2/:path*',
        destination: `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://api-gateway:8080'}/oauth2/:path*`,
      },
    ];
  },
};

export default nextConfig;
