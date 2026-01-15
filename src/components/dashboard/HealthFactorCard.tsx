"use client";

import { useHealthFactor } from "@/hooks/useHealthFactor";
import { useUserPosition } from "@/hooks/useUserPosition";
import { useAccount } from "wagmi";
import GlassSurface from "../reactbits/GlassSurface";

export function HealthFactorCard() {
  const { isConnected } = useAccount();
  const healthFactor = useHealthFactor();
  const { data: position } = useUserPosition();

  const getHealthLabel = () => {
    if (!healthFactor) return { label: "No Position", color: "text-muted-foreground" };

    switch (healthFactor.status) {
      case "safe":
        return { label: "Healthy", color: "text-success" };
      case "warning":
        return { label: "Warning", color: "text-warning" };
      case "danger":
        return { label: "At Risk", color: "text-destructive" };
      default:
        return { label: "Unknown", color: "text-muted-foreground" };
    }
  };

  const status = getHealthLabel();
  const displayValue = healthFactor?.numericValue ?? 0;
  const isInfinity = displayValue === Infinity || displayValue > 999999;

  // Calculate progress bar width (capped at 3 for visualization)
  const progressWidth = isInfinity
    ? 100
    : Math.min((displayValue / 3) * 100, 100);

  if (!isConnected) {
    return (
      <GlassSurface className="cursor-target p-6 space-y-4" intensity="medium">
        <h3 className="text-lg font-semibold">Health Factor</h3>
        <div className="text-center py-6">
          <p className="text-muted-foreground text-sm">
            Connect wallet to view
          </p>
        </div>
      </GlassSurface>
    );
  }

  const hasBorrow = position && position.borrowAssets > 0n;

  return (
    <GlassSurface className="cursor-target p-6 space-y-4" intensity="medium">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Health Factor</h3>
        <span className={`text-sm font-medium ${status.color}`}>
          {status.label}
        </span>
      </div>

      <div className="space-y-2">
        <div className="text-5xl font-bold text-primary font-mono">
          {!hasBorrow ? (
            <span className="text-muted-foreground text-2xl">No Borrow</span>
          ) : isInfinity ? (
            "∞"
          ) : (
            displayValue.toFixed(2)
          )}
        </div>
      </div>

      {hasBorrow && (
        <>
          <div className="space-y-1">
            <div className="h-2 bg-muted/30 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-500 rounded-full ${
                  healthFactor?.status === "safe"
                    ? "bg-success"
                    : healthFactor?.status === "warning"
                    ? "bg-warning"
                    : "bg-destructive"
                }`}
                style={{ width: `${progressWidth}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Liquidation: 1.0</span>
              <span>Safe: 2.0+</span>
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            {healthFactor?.status === "safe"
              ? "Your position is healthy"
              : healthFactor?.status === "warning"
              ? "Consider adding collateral"
              : "Position at liquidation risk"}
          </p>
        </>
      )}
    </GlassSurface>
  );
}
