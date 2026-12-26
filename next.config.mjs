import { execSync } from 'node:child_process';

// Build-id visible en el pie de la home: commit de GitHub Actions o el del repo local.
function buildId() {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA.slice(0, 7);
  try {
    return execSync('git rev-parse --short HEAD').toString().trim();
  } catch {
    return 'local';
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  env: { NEXT_PUBLIC_BUILD_ID: buildId() },
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
