/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  typescript: { ignoreBuildErrors: true },
  // No next/image in the app: don't run the image optimizer at all (GHSA-2464 surface).
  images: { unoptimized: true },
};

export default nextConfig;
