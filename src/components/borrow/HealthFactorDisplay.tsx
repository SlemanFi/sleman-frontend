"use client";

/**
 * Health Factor Display
 * Visual display of user's health factor with status indicators
 */

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { useHealthFactor } from "@/hooks/useHealthFactor";
import { formatHealthFactor } from "@/lib/format";
import { HEALTH_THRESHOLDS } from "@/lib/constants";

export function HealthFactorDisplay() {
  const healthData = useHealthFactor();

  if (!healthData) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Health Factor</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-32 text-muted-foreground">
            <p className="text-sm">No active position</p>
            <p className="text-xs mt-8">Supply collateral and borrow to see your health factor</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const { value, numericValue, status, color, isHealthy } = healthData;
  const formattedHF = formatHealthFactor(value);

  // Calculate percentage for progress bar (cap at 200% = health factor of 2.0)
  const percentage = Math.min((numericValue / 2) * 100, 100);

  // Get status display
  const getStatusInfo = () => {
    switch (status) {
      case "safe":
        return {
          label: "SAFE",
          description: "Your position is healthy",
          emoji: "✓",
        };
      case "warning":
        return {
          label: "WARNING",
          description: "Approaching liquidation threshold",
          emoji: "⚠️",
        };
      case "danger":
        return {
          label: "DANGER",
          description: "Your position can be liquidated!",
          emoji: "⚠️",
        };
      default:
        return {
          label: "UNKNOWN",
          description: "",
          emoji: "",
        };
    }
  };

  const statusInfo = getStatusInfo();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Health Factor</CardTitle>
      </CardHeader>

      <CardContent>
        {/* Health Factor Value */}
        <div className="flex items-baseline gap-12 mb-24">
          <span className="text-5xl font-bold font-mono">
            {formattedHF}
          </span>
          <span className={`text-sm font-semibold px-12 py-4 rounded status-${status}`}>
            {statusInfo.label}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="mb-24">
          <div className="health-bar h-12">
            <div
              className={`health-bar-fill bg-${color}`}
              style={{ width: `${percentage}%` }}
            />
          </div>

          {/* Threshold Markers */}
          <div className="flex justify-between mt-8 text-xs text-muted-foreground">
            <span>0.0</span>
            <span className="text-warning">{HEALTH_THRESHOLDS.LIQUIDATION}</span>
            <span className="text-success">{HEALTH_THRESHOLDS.SAFE}+</span>
          </div>
        </div>

        {/* Status Description */}
        <div className={`p-12 border-2 border-${color}/30 bg-${color}/5 rounded`}>
          <p className={`text-sm font-medium text-${color}`}>
            {statusInfo.emoji} {statusInfo.description}
          </p>
        </div>

        {/* Explanation */}
        <div className="mt-24 p-16 border border-border/50 rounded">
          <p className="text-xs text-muted-foreground mb-8 font-semibold">
            What is Health Factor?
          </p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Health Factor represents the safety of your collateralized position.
            If it drops below {HEALTH_THRESHOLDS.LIQUIDATION}, your collateral can be liquidated.
          </p>
          <div className="mt-12 space-y-4 text-xs">
            <div className="flex items-center gap-8">
              <div className="w-12 h-12 rounded-full bg-success" />
              <span className="text-muted-foreground">
                &gt; {HEALTH_THRESHOLDS.SAFE}: Safe
              </span>
            </div>
            <div className="flex items-center gap-8">
              <div className="w-12 h-12 rounded-full bg-warning" />
              <span className="text-muted-foreground">
                {HEALTH_THRESHOLDS.LIQUIDATION} - {HEALTH_THRESHOLDS.WARNING}: Warning
              </span>
            </div>
            <div className="flex items-center gap-8">
              <div className="w-12 h-12 rounded-full bg-destructive" />
              <span className="text-muted-foreground">
                &lt; {HEALTH_THRESHOLDS.LIQUIDATION}: Liquidatable
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
