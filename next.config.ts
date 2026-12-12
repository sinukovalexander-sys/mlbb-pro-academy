import type { NextConfig } from "next";

/**
 * Anti-copy notes (best-effort, not unbreakable):
 * - productionBrowserSourceMaps: false — no public source maps
 * - webpack-obfuscator on client production bundles (string array only;
 *   control-flow flattening disabled — breaks React)
 * - Real paywall is server cookies + API auth; client guards are UX deterrents
 * See docs/LICENSING.md
 */
const nextConfig: NextConfig = {
  productionBrowserSourceMaps: false,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  webpack: (config, { dev, isServer }) => {
    if (!dev && !isServer) {
      // Lazy require so `next dev` (Turbopack) does not need the plugin
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const WebpackObfuscator = require("webpack-obfuscator");
      config.plugins = config.plugins || [];
      config.plugins.push(
        new WebpackObfuscator(
          {
            compact: true,
            controlFlowFlattening: false,
            deadCodeInjection: false,
            debugProtection: false,
            disableConsoleOutput: false,
            identifierNamesGenerator: "hexadecimal",
            renameGlobals: false,
            selfDefending: false,
            stringArray: true,
            rotateStringArray: true,
            stringArrayThreshold: 0.75,
            splitStrings: false,
            unicodeEscapeSequence: false,
          },
          ["**/node_modules/**"],
        ),
      );
    }
    return config;
  },
};

export default nextConfig;
