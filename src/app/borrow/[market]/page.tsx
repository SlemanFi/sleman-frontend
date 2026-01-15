"use client";

/**
 * Borrow Market Detail Page
 * Bento layout with collateral supply, borrow form, and health factor
 */

import { use, useState } from "react";
import Link from "next/link";
import GlassSurface from "@/components/reactbits/GlassSurface";
import { SupplyCollateralForm } from "@/components/supply/SupplyCollateralForm";
import { WithdrawCollateralForm } from "@/components/supply/WithdrawCollateralForm";
import { BorrowForm } from "@/components/borrow/BorrowForm";
import { HealthFactorDisplay } from "@/components/borrow/HealthFactorDisplay";
import { useLatestProtocolMetrics } from "@/hooks/useProtocolMetrics";
import { useUserPosition } from "@/hooks/useUserPosition";
import { useHealthFactor } from "@/hooks/useHealthFactor";
import { useAccount } from "wagmi";
import { formatUnits } from "viem";

export default function BorrowDetailPage({
  params,
}: {
  params: Promise<{ market: string }>;
}) {
  const { market } = use(params);
  const { isConnected } = useAccount();
  const { data: metrics } = useLatestProtocolMetrics();
  const { data: position } = useUserPosition();
  const healthFactor = useHealthFactor();
  const [activeCollateralTab, setActiveCollateralTab] = useState<"supply" | "withdraw">("supply");

  const marketInfo = {
    usdc: {
      name: "USD Coin",
      symbol: "USDC",
      decimals: 6,
    },
  }[market] || { name: "Unknown", symbol: "???", decimals: 6 };

  return (
    <div className="min-h-screen p-4 md:p-6">
      <div className="max-w-[1600px] mx-auto space-y-4">
        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 text-xs">
          <Link
            href="/borrow"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            Borrow Markets
          </Link>
          <span className="text-muted-foreground">/</span>
          <span className="font-medium">{marketInfo.symbol}</span>
        </div>

        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <h1 className="text-2xl font-bold">Borrow {marketInfo.symbol}</h1>
            <p className="text-xs text-muted-foreground">
              Supply collateral and borrow against your position
            </p>
          </div>
          <div className="hidden md:flex items-center gap-3">
            <div className="text-right">
              <p className="text-[10px] text-muted-foreground">Borrow APY</p>
              <p className="text-lg font-bold text-slate-300 font-mono">
                {metrics ? `${parseFloat(metrics.borrowAPY).toFixed(2)}%` : "--"}
              </p>
            </div>
          </div>
        </div>

        {/* Bento Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Main Content - 2 cols */}
          <div className="lg:col-span-2 space-y-3">
            {/* Collateral Section with Tabs */}
            <GlassSurface className="p-3" intensity="medium">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-slate-700/50 flex items-center justify-center text-[10px] font-bold text-slate-300">
                    1
                  </div>
                  <h2 className="text-sm font-semibold">Collateral (WETH)</h2>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex gap-3 border-b border-border pb-2 mb-3">
                <button
                  onClick={() => setActiveCollateralTab("supply")}
                  className={`text-sm font-semibold pb-1.5 transition-colors ${
                    activeCollateralTab === "supply"
                      ? "text-primary border-b-2 border-primary"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Supply
                </button>
                <button
                  onClick={() => setActiveCollateralTab("withdraw")}
                  className={`text-sm font-semibold pb-1.5 transition-colors ${
                    activeCollateralTab === "withdraw"
                      ? "text-primary border-b-2 border-primary"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Withdraw
                </button>
              </div>

              {/* Form Content */}
              {activeCollateralTab === "supply" ? (
                <SupplyCollateralForm />
              ) : (
                <WithdrawCollateralForm />
              )}
            </GlassSurface>

            {/* Step 2: Borrow */}
            <GlassSurface className="p-3" intensity="medium">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-slate-700/50 flex items-center justify-center text-[10px] font-bold text-slate-300">
                    2
                  </div>
                  <h2 className="text-sm font-semibold">Borrow USDC</h2>
                </div>
                <span className="text-[10px] text-muted-foreground">
                  Against your collateral
                </span>
              </div>
              <BorrowForm />
            </GlassSurface>
          </div>

          {/* Sidebar - 1 col */}
          <div className="space-y-3">
            {/* Health Factor */}
            <GlassSurface className="cursor-target p-3 space-y-2" intensity="medium">
              <h3 className="text-xs font-semibold">Health Factor</h3>

              {!isConnected ? (
                <p className="text-[10px] text-muted-foreground">
                  Connect wallet to view
                </p>
              ) : !healthFactor ? (
                <div className="text-center py-2">
                  <p className="text-2xl font-bold text-muted-foreground">--</p>
                  <p className="text-[10px] text-muted-foreground mt-1">
                    No position yet
                  </p>
                </div>
              ) : (
                <>
                  <div className="text-center py-1">
                    <p
                      className="text-3xl font-bold font-mono"
                      style={{ color: healthFactor.color }}
                    >
                      {healthFactor.numericValue === Infinity
                        ? "∞"
                        : healthFactor.numericValue.toFixed(2)}
                    </p>
                    <p
                      className="text-[10px] font-medium mt-0.5"
                      style={{ color: healthFactor.color }}
                    >
                      {healthFactor.status === "safe"
                        ? "Healthy"
                        : healthFactor.status === "warning"
                        ? "Warning"
                        : "At Risk"}
                    </p>
                  </div>

                  <div className="space-y-0.5">
                    <div className="h-1.5 bg-muted/30 rounded-full overflow-hidden">
                      <div
                        className="h-full transition-all duration-500 rounded-full"
                        style={{
                          width: `${Math.min(
                            (healthFactor.numericValue / 3) * 100,
                            100
                          )}%`,
                          backgroundColor: healthFactor.color,
                        }}
                      />
                    </div>
                    <div className="flex justify-between text-[9px] text-muted-foreground">
                      <span>Liquidation: 1.0</span>
                      <span>Safe: 2.0+</span>
                    </div>
                  </div>
                </>
              )}
            </GlassSurface>

            {/* Your Position */}
            <GlassSurface className="cursor-target p-3 space-y-2" intensity="medium">
              <h3 className="text-xs font-semibold">Your Position</h3>

              {!isConnected ? (
                <p className="text-[10px] text-muted-foreground">
                  Connect wallet to view position
                </p>
              ) : (
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-muted-foreground">
                      WETH Collateral
                    </span>
                    <span className="font-mono text-xs font-medium">
                      {position?.collateralWETH
                        ? parseFloat(
                            formatUnits(position.collateralWETH, 18)
                          ).toFixed(4)
                        : "0.0000"}
                    </span>
                  </div>

                  <div className="pt-1.5 border-t border-border">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] text-muted-foreground">
                        Borrowed
                      </span>
                      <span className="font-mono text-xs font-medium">
                        $
                        {position?.borrowAssets
                          ? parseFloat(
                              formatUnits(position.borrowAssets, 6)
                            ).toFixed(2)
                          : "0.00"}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </GlassSurface>

            {/* Market Info */}
            <GlassSurface className="cursor-target p-3 space-y-2" intensity="medium">
              <h3 className="text-xs font-semibold">Market Info</h3>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-muted-foreground">
                    Borrow APY
                  </span>
                  <span className="font-mono text-xs font-medium text-slate-300">
                    {metrics
                      ? `${parseFloat(metrics.borrowAPY).toFixed(2)}%`
                      : "--"}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-muted-foreground">
                    Available Liquidity
                  </span>
                  <span className="font-mono text-xs font-medium">
                    $
                    {metrics?.totalSupplyAssets && metrics?.totalBorrowAssets
                      ? (
                          (Number(metrics.totalSupplyAssets) -
                            Number(metrics.totalBorrowAssets)) /
                          1e6
                        ).toFixed(2)
                      : "0.00"}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-muted-foreground">
                    Utilization
                  </span>
                  <span className="font-mono text-xs font-medium">
                    {metrics
                      ? `${parseFloat(metrics.utilizationRate).toFixed(2)}%`
                      : "--"}
                  </span>
                </div>
              </div>
            </GlassSurface>

            {/* Collateral Requirements */}
            <GlassSurface className="cursor-target p-3 space-y-2" intensity="medium">
              <h3 className="text-xs font-semibold">Collateral Requirements</h3>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-muted-foreground">
                    WETH LTV
                  </span>
                  <span className="font-mono text-xs font-medium">85%</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-muted-foreground">
                    Liquidation Threshold
                  </span>
                  <span className="font-mono text-xs font-medium">1.0</span>
                </div>
              </div>
            </GlassSurface>
          </div>
        </div>
      </div>
    </div>
  );
}
