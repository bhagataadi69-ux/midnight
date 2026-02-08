/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config, { isServer }) => {
    // Handle WASM files from Midnight SDK
    config.experiments = {
      ...config.experiments,
      asyncWebAssembly: true,
      layers: true,
    };

    // Workaround: @midnight-ntwrk/compact-runtime has "default" before "types"
    // in its exports field, which webpack rejects. Alias to its main entry directly.
    config.resolve.alias = {
      ...config.resolve.alias,
      '@midnight-ntwrk/compact-runtime': require.resolve('@midnight-ntwrk/compact-runtime'),
    };

    // Polyfill Node.js modules for browser (Midnight SDK needs these)
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        crypto: require.resolve('crypto-browserify'),
        stream: require.resolve('stream-browserify'),
        buffer: require.resolve('buffer'),
      };
    }

    return config;
  },
  // Transpile workspace packages
  transpilePackages: ['@veteran-support/api', '@veteran-support/contracts'],
};

module.exports = nextConfig;
