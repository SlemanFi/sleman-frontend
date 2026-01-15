"use client";

/**
 * Earn Markets Page
 * List of available markets for supplying liquidity
 */

import { MarketCard } from "@/components/markets/MarketCard";
import { useLatestProtocolMetrics } from "@/hooks/useProtocolMetrics";
import GlassSurface from "@/components/reactbits/GlassSurface";

export default function EarnPage() {
  const { data: metrics, isLoading } = useLatestProtocolMetrics();

  // For now, single USDC market
  const markets = [
    {
      id: "usdc",
      name: "USD Coin",
      symbol: "USDC",
      supplyAPY: metrics?.supplyAPY || "0",
      totalSupply: metrics?.totalSupplyAssets,
      utilization: metrics?.utilizationRate || "0",
      tvl: metrics?.tvl,
    },
  ];

  return (
    <div className="min-h-screen p-6 md:p-8">
      <div className="max-w-[1400px] mx-auto space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold">Earn Markets</h1>
          <p className="text-muted-foreground">
            Supply liquidity and earn competitive yields from borrowers
          </p>
        </div>

        {/* Stats Bar */}
        <GlassSurface className="cursor-target p-4" intensity="medium">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-6">
              <div>
                <p className="text-xs text-muted-foreground">Total Value Locked</p>
                <p className="text-lg font-bold font-mono text-primary">
                  {metrics?.tvl
                    ? `$${(Number(metrics.tvl) / 1e6).toFixed(2)}`
                    : "$0.00"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Average APY</p>
                <p className="text-lg font-bold font-mono text-primary">
                  {metrics ? `${parseFloat(metrics.supplyAPY).toFixed(2)}%` : "0.00%"}
                </p>
              </div>
            </div>
            <div className="text-sm text-muted-foreground">
              {markets.length} market{markets.length !== 1 ? "s" : ""} available
            </div>
          </div>
        </GlassSurface>

        {/* Markets Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <GlassSurface key={i} className="p-6 h-[280px]" intensity="medium">
                <div className="animate-pulse space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-muted/20" />
                    <div className="space-y-2">
                      <div className="h-5 w-24 bg-muted/20 rounded" />
                      <div className="h-4 w-20 bg-muted/20 rounded" />
                    </div>
                  </div>
                  <div className="space-y-3 pt-4">
                    <div className="h-8 w-full bg-muted/20 rounded" />
                    <div className="h-4 w-full bg-muted/20 rounded" />
                    <div className="h-4 w-full bg-muted/20 rounded" />
                  </div>
                </div>
              </GlassSurface>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {markets.map((market) => (
              <MarketCard key={market.id} market={market} type="earn" />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
