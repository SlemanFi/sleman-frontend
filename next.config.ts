import type { NextConfig } from "next";
import './src/lib/ssr-polyfills'; // Import SSR polyfills to prevent indexedDB errors

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
};

export default nextConfig;
