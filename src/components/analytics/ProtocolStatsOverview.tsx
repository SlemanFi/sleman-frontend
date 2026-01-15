"use client";

/**
 * Protocol Stats Overview
 * Displays key protocol metrics (TVL, utilization, APY, etc.)
 */

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { useProtocolMetrics } from "@/hooks/useProtocolMetrics";
import { formatTokenAmount, formatPercentage, formatAPY } from "@/lib/format";

export function ProtocolStatsOverview() {
  const { data: metrics, isLoading } = useProtocolMetrics();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Protocol Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-32">
            <div className="loading-spinner mx-auto" />
            <p className="text-sm text-muted-foreground mt-16">Loading protocol data...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!metrics || metrics.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Protocol Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-32 text-muted-foreground">
            <p className="text-sm">No protocol data available</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Get latest metrics
  const latest = metrics[0];

  const stats = [
    {
      label: "Total Supply",
      value: formatTokenAmount(latest.totalSupplyAssets, "USDC", true),
      description: "Total USDC supplied by lenders",
      color: "text-primary",
    },
    {
      label: "Total Borrowed",
      value: formatTokenAmount(latest.totalBorrowAssets, "USDC", true),
      description: "Total USDC borrowed by users",
      color: "text-foreground",
    },
    {
      label: "Utilization Rate",
      value: formatPercentage(latest.utilizationRate),
      description: "Percentage of supplied assets being borrowed",
      color: "text-foreground",
    },
    {
      label: "Supply APY",
      value: formatAPY(latest.supplyAPY),
      description: "Annual yield for liquidity providers",
      color: "text-primary",
    },
    {
      label: "Borrow APY",
      value: formatAPY(latest.borrowAPY),
      description: "Annual interest rate for borrowers",
      color: "text-foreground",
    },
    {
      label: "Total Reserves",
      value: formatTokenAmount(latest.totalReserves, "USDC", true),
      description: "Protocol reserves accumulated from fees",
      color: "text-muted-foreground",
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Protocol Overview</CardTitle>
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-24">
          {stats.map((stat) => (
            <div key={stat.label} className="p-16 border-2 border-border rounded">
              <p className="text-xs text-muted-foreground mb-8 font-semibold uppercase tracking-wide">
                {stat.label}
              </p>
              <p className={`text-3xl font-bold font-mono mb-8 ${stat.color}`}>
                {stat.value}
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {stat.description}
              </p>
            </div>
          ))}
        </div>

        {/* Last Updated */}
        <div className="mt-24 text-center">
          <p className="text-xs text-muted-foreground">
            Last updated: Block {latest.blockNumber.toString()}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
