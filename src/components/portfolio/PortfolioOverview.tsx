"use client";

/**
 * Portfolio Overview
 * Displays user's total collateral, supply, and borrow positions
 */

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { useUserPosition } from "@/hooks/useUserPosition";
import { useHealthFactor } from "@/hooks/useHealthFactor";
import { formatTokenAmount, formatHealthFactor } from "@/lib/format";

export function PortfolioOverview() {
  const { data: position, isLoading } = useUserPosition();
  const healthData = useHealthFactor();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Your Position</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-32">
            <div className="loading-spinner mx-auto" />
            <p className="text-sm text-muted-foreground mt-16">Loading position...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!position) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Your Position</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-32 text-muted-foreground">
            <p className="text-sm">No active position</p>
            <p className="text-xs mt-8">Start by supplying collateral or liquidity</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const hasCollateral = position.collateralWETH > 0n;
  const hasSupply = position.supplyAssets > 0n;
  const hasBorrow = position.borrowAssets > 0n;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your Position</CardTitle>
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-24">
          {/* Collateral */}
          <div className="p-16 border-2 border-border rounded">
            <p className="text-xs text-muted-foreground mb-12 font-semibold">COLLATERAL</p>
            {hasCollateral ? (
              <div className="space-y-8">
                {position.collateralWETH > 0n && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm">WETH</span>
                    <span className="text-sm font-mono font-semibold">
                      {formatTokenAmount(position.collateralWETH, "WETH", true)}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No collateral</p>
            )}
          </div>

          {/* Supply */}
          <div className="p-16 border-2 border-border rounded">
            <p className="text-xs text-muted-foreground mb-12 font-semibold">SUPPLIED</p>
            {hasSupply ? (
              <div className="flex items-center justify-between">
                <span className="text-sm">USDC</span>
                <span className="text-sm font-mono font-semibold text-primary">
                  {formatTokenAmount(position.supplyAssets, "USDC", true)}
                </span>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No liquidity supplied</p>
            )}
          </div>

          {/* Borrow */}
          <div className="p-16 border-2 border-border rounded">
            <p className="text-xs text-muted-foreground mb-12 font-semibold">BORROWED</p>
            {hasBorrow ? (
              <div className="flex items-center justify-between">
                <span className="text-sm">USDC</span>
                <span className="text-sm font-mono font-semibold text-destructive">
                  {formatTokenAmount(position.borrowAssets, "USDC", true)}
                </span>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No debt</p>
            )}
          </div>
        </div>

        {/* Health Factor Summary */}
        {hasBorrow && healthData && (
          <div className="mt-24 p-16 border-2 border-primary/30 bg-primary/5 rounded">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">Health Factor</span>
              <span className={`text-xl font-bold font-mono ${
                healthData.status === "safe" ? "text-success" :
                healthData.status === "warning" ? "text-warning" :
                "text-destructive"
              }`}>
                {formatHealthFactor(healthData.value)}
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
