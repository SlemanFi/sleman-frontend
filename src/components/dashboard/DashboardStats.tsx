"use client";

import { useUserPosition } from "@/hooks/useUserPosition";
import { useLatestProtocolMetrics } from "@/hooks/useProtocolMetrics";
import { useAccount } from "wagmi";
import GlassSurface from "../reactbits/GlassSurface";
import { formatUnits } from "viem";

function formatUSD(value: bigint | undefined, decimals: number = 6): string {
  if (!value) return "$0.00";
  const num = parseFloat(formatUnits(value, decimals));
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function DashboardStats() {
  const { isConnected } = useAccount();
  const { data: position, isLoading: positionLoading } = useUserPosition();
  const { data: metrics, isLoading: metricsLoading } = useLatestProtocolMetrics();

  const stats = [
    {
      label: "Total Supplied",
      value: formatUSD(position?.supplyAssets),
      description: "Your USDC supply",
      loading: positionLoading,
    },
    {
      label: "Supply APY",
      value: metrics ? `${parseFloat(metrics.supplyAPY).toFixed(2)}%` : "0.00%",
      description: "Current earning rate",
      loading: metricsLoading,
    },
    {
      label: "Total Borrowed",
      value: formatUSD(position?.borrowAssets),
      description: "Your USDC debt",
      loading: positionLoading,
    },
    {
      label: "Borrow APY",
      value: metrics ? `${parseFloat(metrics.borrowAPY).toFixed(2)}%` : "0.00%",
      description: "Current borrow rate",
      loading: metricsLoading,
    },
  ];

  if (!isConnected) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <GlassSurface
            key={index}
            className="cursor-target p-6 space-y-2"
            intensity="medium"
          >
            <p className="text-sm text-muted-foreground">{stat.label}</p>
            <p className="text-3xl font-bold text-primary">--</p>
            <p className="text-xs text-muted-foreground">{stat.description}</p>
          </GlassSurface>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, index) => (
        <GlassSurface
          key={index}
          className="cursor-target p-6 space-y-2"
          intensity="medium"
        >
          <p className="text-sm text-muted-foreground">{stat.label}</p>
          {stat.loading ? (
            <div className="h-9 w-24 bg-muted/20 rounded animate-pulse" />
          ) : (
            <p className="text-3xl font-bold text-primary">{stat.value}</p>
          )}
          <p className="text-xs text-muted-foreground">{stat.description}</p>
        </GlassSurface>
      ))}
    </div>
  );
}
