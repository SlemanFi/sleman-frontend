"use client";

import { useUserPosition } from "@/hooks/useUserPosition";
import { useAccount } from "wagmi";
import GlassSurface from "../reactbits/GlassSurface";
import { formatUnits } from "viem";

function formatAmount(value: bigint | undefined, decimals: number = 18): string {
  if (!value || value === 0n) return "0.00";
  return parseFloat(formatUnits(value, decimals)).toFixed(4);
}

function formatUSD(value: bigint | undefined, decimals: number = 6): string {
  if (!value || value === 0n) return "$0.00";
  const num = parseFloat(formatUnits(value, decimals));
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(num);
}

export function PortfolioSummary() {
  const { isConnected } = useAccount();
  const { data: position, isLoading } = useUserPosition();

  if (!isConnected) {
    return (
      <GlassSurface className="cursor-target p-6" intensity="medium">
        <h2 className="text-2xl font-bold mb-6">Portfolio Summary</h2>
        <div className="text-center py-8">
          <p className="text-muted-foreground">
            Connect your wallet to view portfolio
          </p>
        </div>
      </GlassSurface>
    );
  }

  if (isLoading) {
    return (
      <GlassSurface className="cursor-target p-6" intensity="medium">
        <h2 className="text-2xl font-bold mb-6">Portfolio Summary</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-3">
              <div className="h-4 w-24 bg-muted/20 rounded animate-pulse" />
              <div className="h-8 w-32 bg-muted/20 rounded animate-pulse" />
            </div>
          ))}
        </div>
      </GlassSurface>
    );
  }

  const portfolioItems = [
    {
      title: "Collateral",
      items: [
        {
          asset: "WETH",
          amount: formatAmount(position?.collateralWETH, 18),
          symbol: "WETH",
        },
      ],
    },
    {
      title: "Supplied",
      items: [
        {
          asset: "USDC",
          amount: formatUSD(position?.supplyAssets, 6),
          symbol: "USDC",
        },
      ],
    },
    {
      title: "Borrowed",
      items: [
        {
          asset: "USDC",
          amount: formatUSD(position?.borrowAssets, 6),
          symbol: "USDC",
        },
      ],
    },
  ];

  return (
    <GlassSurface className="cursor-target p-6" intensity="medium">
      <h2 className="text-2xl font-bold mb-6">Portfolio Summary</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {portfolioItems.map((section) => (
          <div key={section.title} className="space-y-3">
            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              {section.title}
            </h3>
            <div className="space-y-2">
              {section.items.map((item) => (
                <div
                  key={item.asset}
                  className="flex items-center justify-between p-3 rounded-lg bg-background/50"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold">
                      {item.symbol.slice(0, 2)}
                    </div>
                    <span className="font-medium">{item.symbol}</span>
                  </div>
                  <span className="font-mono text-sm">{item.amount}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </GlassSurface>
  );
}
