/**
 * wagmi Configuration
 * Web3 client setup for Sleman Lending Protocol
 *
 * Fixed: Unified RPC configuration with fallback to prevent RPC mismatch errors
 */

// Import SSR polyfills first to ensure they're loaded before any WalletConnect code
import "./ssr-polyfills";

import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { arbitrumSepolia } from "wagmi/chains";
import { createStorage, noopStorage } from "wagmi";
import { http, fallback } from "viem";

// Primary RPC endpoint
const PRIMARY_RPC = "https://arbitrum-sepolia.drpc.org";

// Fallback RPC endpoints for reliability
const FALLBACK_RPCS = [
  "https://sepolia-rollup.arbitrum.io/rpc",
  "https://arbitrum-sepolia.blockpi.network/v1/rpc/public",
];

// Custom Arbitrum Sepolia chain with reliable RPC
const arbitrumSepoliaCustom = {
  ...arbitrumSepolia,
  rpcUrls: {
    default: {
      http: [PRIMARY_RPC],
    },
  },
};

// Create safe storage wrapper with additional checks
const createSafeStorage = () => {
  if (typeof window === 'undefined') {
    return noopStorage;
  }

  // Additional check for localStorage availability
  try {
    const testKey = '__test__';
    window.localStorage.setItem(testKey, 'test');
    window.localStorage.removeItem(testKey);
    return window.localStorage;
  } catch (e) {
    console.warn('localStorage not available, using noopStorage');
    return noopStorage;
  }
};

// Create fallback transport with multiple RPCs for reliability
const arbitrumSepoliaTransport = fallback([
  http(PRIMARY_RPC, {
    batch: true,
    retryCount: 3,
    retryDelay: 1000,
    timeout: 30_000,
  }),
  ...FALLBACK_RPCS.map((url) =>
    http(url, {
      batch: true,
      retryCount: 2,
      retryDelay: 500,
      timeout: 20_000,
    })
  ),
]);

export const config = getDefaultConfig({
  appName: "Sleman Lending Protocol",
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID!,
  chains: [arbitrumSepoliaCustom],
  ssr: true,
  // Use safe storage wrapper to prevent indexedDB errors during SSR
  storage: createStorage({
    storage: createSafeStorage(),
  }),
  transports: {
    [arbitrumSepoliaCustom.id]: arbitrumSepoliaTransport,
  },
});
