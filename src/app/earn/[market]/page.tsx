"use client";

/**
 * Earn Market Detail Page
 * Bento layout with supply/withdraw forms and market stats
 */

import { use, useState } from "react";
import Link from "next/link";
import GlassSurface from "@/components/reactbits/GlassSurface";
import { SupplyLiquidityForm } from "@/components/supply/SupplyLiquidityForm";
import { WithdrawLiquidityForm } from "@/components/supply/WithdrawLiquidityForm";
import { useLatestProtocolMetrics } from "@/hooks/useProtocolMetrics";
import { useUserPosition } from "@/hooks/useUserPosition";
import { useAccount } from "wagmi";
import { formatUnits } from "viem";
import ActionButton from "@/components/ui/ActionButton";

export default function EarnDetailPage({
  params,
}: {
  params: Promise<{ market: string }>;
}) {
  const { market } = use(params);
  const { isConnected } = useAccount();
  const { data: metrics } = useLatestProtocolMetrics();
  const { data: position } = useUserPosition();
  const [activeTab, setActiveTab] = useState<"supply" | "withdraw">("supply");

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
            href="/earn"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            Earn Markets
          </Link>
          <span className="text-muted-foreground">/</span>
          <span className="font-medium">{marketInfo.symbol}</span>
        </div>

        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <h1 className="text-2xl font-bold">Supply {marketInfo.symbol}</h1>
            <p className="text-xs text-muted-foreground">
              Earn competitive yields by supplying liquidity
            </p>
          </div>
          <div className="hidden md:flex items-center gap-3">
            <div className="text-right">
              <p className="text-[10px] text-muted-foreground">Current APY</p>
              <p className="text-lg font-bold text-primary font-mono">
                {metrics ? `${parseFloat(metrics.supplyAPY).toFixed(2)}%` : "--"}
              </p>
            </div>
          </div>
        </div>

        {/* Bento Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Main Form - 2 cols */}
          <div className="lg:col-span-2">
            <GlassSurface className="p-3" intensity="medium">
              {/* Tabs */}
              <div className="flex gap-3 border-b border-border pb-2 mb-3">
                <button
                  onClick={() => setActiveTab("supply")}
                  className={`text-sm font-semibold pb-1.5 transition-colors ${
                    activeTab === "supply"
                      ? "text-primary border-b-2 border-primary"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Supply
                </button>
                <button
                  onClick={() => setActiveTab("withdraw")}
                  className={`text-sm font-semibold pb-1.5 transition-colors ${
                    activeTab === "withdraw"
                      ? "text-primary border-b-2 border-primary"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Withdraw
                </button>
              </div>

              {/* Form Content */}
              {activeTab === "supply" ? (
                <SupplyLiquidityForm />
              ) : (
                <WithdrawLiquidityForm />
              )}
            </GlassSurface>
          </div>

          {/* Sidebar Stats - 1 col */}
          <div className="space-y-3">
            {/* Market Stats */}
            <GlassSurface className="cursor-target p-3 space-y-2" intensity="medium">
              <h3 className="text-xs font-semibold">Market Stats</h3>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-muted-foreground">
                    Total Supply
                  </span>
                  <span className="font-mono text-xs font-medium">
                    $
                    {metrics?.totalSupplyAssets
                      ? (Number(metrics.totalSupplyAssets) / 1e6).toFixed(2)
                      : "0.00"}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-muted-foreground">
                    Total Borrowed
                  </span>
                  <span className="font-mono text-xs font-medium">
                    $
                    {metrics?.totalBorrowAssets
                      ? (Number(metrics.totalBorrowAssets) / 1e6).toFixed(2)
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
                      : "0.00%"}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-muted-foreground">
                    Reserves
                  </span>
                  <span className="font-mono text-xs font-medium">
                    $
                    {metrics?.totalReserves
                      ? (Number(metrics.totalReserves) / 1e6).toFixed(4)
                      : "0.00"}
                  </span>
                </div>
              </div>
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
                      Supplied
                    </span>
                    <span className="font-mono text-xs font-medium">
                      $
                      {position?.supplyAssets
                        ? parseFloat(
                            formatUnits(position.supplyAssets, 6)
                          ).toFixed(2)
                        : "0.00"}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-muted-foreground">
                      Supply Shares
                    </span>
                    <span className="font-mono text-[10px] font-medium">
                      {position?.supplyShares
                        ? parseFloat(
                            formatUnits(position.supplyShares, 6)
                          ).toFixed(4)
                        : "0.0000"}
                    </span>
                  </div>
                </div>
              )}
            </GlassSurface>

            {/* APY Breakdown */}
            <GlassSurface className="cursor-target p-3 space-y-2" intensity="medium">
              <h3 className="text-xs font-semibold">APY Breakdown</h3>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-muted-foreground">
                    Base APY
                  </span>
                  <span className="font-mono text-xs font-medium text-primary">
                    {metrics
                      ? `${parseFloat(metrics.supplyAPY).toFixed(2)}%`
                      : "--"}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-muted-foreground">
                    Rewards APY
                  </span>
                  <span className="font-mono text-xs font-medium text-muted-foreground">
                    0.00%
                  </span>
                </div>

                <div className="pt-1.5 border-t border-border">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-medium">Net APY</span>
                    <span className="font-mono text-xs font-bold text-primary">
                      {metrics
                        ? `${parseFloat(metrics.supplyAPY).toFixed(2)}%`
                        : "--"}
                    </span>
                  </div>
                </div>
              </div>
            </GlassSurface>
          </div>
        </div>
      </div>
    </div>
  );
}
