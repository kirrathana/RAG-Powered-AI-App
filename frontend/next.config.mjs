/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: process.env.BUILD_DIR || '.next',
  reactStrictMode: true,
  experimental: {
    serverComponentsExternalPackages: ['@xenova/transformers', 'onnxruntime-node', 'pdf-parse'],
  },
  webpack: (config) => {
    // Ignore canvas or native binary warnings if required by pdf-parse
    config.resolve.alias.canvas = false;
    return config;
  },
};

export default nextConfig;
