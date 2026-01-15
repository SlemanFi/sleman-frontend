"use client";

/**
 * Borrow Markets Page
 * List of available markets for borrowing
 */

import { MarketCard } from "@/components/markets/MarketCard";
import { useLatestProtocolMetrics } from "@/hooks/useProtocolMetrics";
import GlassSurface from "@/components/reactbits/GlassSurface";

export default function BorrowPage() {
  const { data: metrics, isLoading } = useLatestProtocolMetrics();

  // For now, single USDC market
  const markets = [
    {
      id: "usdc",
      name: "USD Coin",
      symbol: "USDC",
      borrowAPY: metrics?.borrowAPY || "0",
      totalBorrow: metrics?.totalBorrowAssets,
      utilization: metrics?.utilizationRate || "0",
      tvl: metrics?.tvl,
    },
  ];

  // Collateral types supported
  const collateralTypes = [
    { symbol: "WETH", name: "Wrapped ETH", ltv: "85%" },
  ];

  return (
    <div className="min-h-screen p-6 md:p-8">
      <div className="max-w-[1400px] mx-auto space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold">Borrow Markets</h1>
          <p className="text-muted-foreground">
            Supply collateral and borrow against your position
          </p>
        </div>

        {/* Stats Bar */}
        <GlassSurface className="cursor-target p-4" intensity="medium">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-6">
              <div>
                <p className="text-xs text-muted-foreground">Total Borrowed</p>
                <p className="text-lg font-bold font-mono text-primary">
                  {metrics?.totalBorrowAssets
                    ? `$${(Number(metrics.totalBorrowAssets) / 1e6).toFixed(2)}`
                    : "$0.00"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Borrow APY</p>
                <p className="text-lg font-bold font-mono text-primary">
                  {metrics ? `${parseFloat(metrics.borrowAPY).toFixed(2)}%` : "0.00%"}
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
              <MarketCard key={market.id} market={market} type="borrow" />
            ))}
          </div>
        )}

        {/* Supported Collateral */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold">Supported Collateral</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {collateralTypes.map((collateral) => (
              <GlassSurface
                key={collateral.symbol}
                className="cursor-target p-4"
                intensity="medium"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-sm">
                      {collateral.symbol.slice(0, 2)}
                    </div>
                    <div>
                      <p className="font-medium">{collateral.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {collateral.symbol}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Max LTV</p>
                    <p className="font-bold text-primary">{collateral.ltv}</p>
                  </div>
                </div>
              </GlassSurface>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
