import type { NextConfig } from 'next';

const config: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ['@remotion/renderer', '@remotion/bundler'],
};

export default config;
