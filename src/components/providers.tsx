"use client";

/**
 * Web3 Providers
 * Wraps the app with RainbowKit, wagmi, and TanStack Query
 *
 * Fixed: Proper mounting logic to prevent RPC mismatch during hydration
 * Note: WagmiProvider and QueryClientProvider wrap during SSR for hooks to work,
 *       but RainbowKitProvider only renders after mount to prevent indexedDB errors
 */

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WagmiProvider } from "wagmi";
import { RainbowKitProvider, darkTheme } from "@rainbow-me/rainbowkit";
import { config } from "@/lib/wagmi";
import { arbitrumSepolia } from "wagmi/chains";
import "@rainbow-me/rainbowkit/styles.css";
import { useState, useEffect } from "react";

// Create QueryClient outside component to prevent recreation on re-renders
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5000,
    },
  },
});

export function Providers({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        {mounted ? (
          <RainbowKitProvider
            initialChain={arbitrumSepolia}
            theme={darkTheme({
              accentColor: "#12AAFF",
              accentColorForeground: "white",
              borderRadius: "medium",
            })}
          >
            {children}
          </RainbowKitProvider>
        ) : (
          <div className="min-h-screen bg-background">{children}</div>
        )}
      </QueryClientProvider>
    </WagmiProvider>
  );
}
