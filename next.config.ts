import type { NextConfig } from "next";

/**
 * Anti-copy notes (best-effort, not unbreakable):
 * - productionBrowserSourceMaps: false — no public source maps
 * - Real paywall is server cookies + API auth; client guards are UX deterrents
 * - Do NOT use webpack-obfuscator with Next: forcing `next build --webpack`
 *   without @tailwindcss/postcss ships empty @layer utilities (unstyled prod).
 *   Obfuscation also risks breaking React hydration. Keep server-side gates.
 * See docs/LICENSING.md
 */
const nextConfig: NextConfig = {
  productionBrowserSourceMaps: false,
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
