const repo = 'auc-global-partnerships-map';
const isPages = process.env.GITHUB_PAGES === 'true';
const basePath = isPages ? `/${repo}` : '';
const publicOnly = process.env.PUBLIC_ONLY === 'true';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: { unoptimized: true },
  basePath,
  assetPrefix: basePath,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_PUBLIC_ONLY: String(publicOnly),
  },
};

export default nextConfig;
