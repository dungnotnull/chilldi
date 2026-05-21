/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['i.ytimg.com', 'img.youtube.com'],
    unoptimized: true,
  },
  // Disable turbopack and use webpack instead
  webpack: (config, { isServer }) => {
    // Reduce parallelism to prevent worker issues
    config.parallelism = 1
    return config
  },
}
module.exports = nextConfig
