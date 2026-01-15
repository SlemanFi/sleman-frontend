/**
 * useHealthFactor Hook
 * Calculates and monitors user's health factor
 */

import { useMemo } from "react";
import { useUserPosition } from "./useUserPosition";
import { HEALTH_THRESHOLDS } from "@/lib/constants";

export type HealthStatus = "safe" | "warning" | "danger";

export interface HealthFactorData {
  value: string;
  numericValue: number;
  status: HealthStatus;
  color: string;
  isHealthy: boolean;
}

export function useHealthFactor(): HealthFactorData | null {
  const { data: position } = useUserPosition();

  return useMemo(() => {
    if (!position) return null;

    const hf = parseFloat(position.healthFactor);

    // Determine status
    let status: HealthStatus;
    let color: string;

    if (hf >= 999999 || hf >= HEALTH_THRESHOLDS.SAFE) {
      status = "safe";
      color = "hsl(var(--success))";
    } else if (hf >= HEALTH_THRESHOLDS.WARNING) {
      status = "warning";
      color = "hsl(var(--warning))";
    } else {
      status = "danger";
      color = "hsl(var(--destructive))";
    }

    return {
      value: position.healthFactor,
      numericValue: hf,
      status,
      color,
      isHealthy: position.isHealthy,
    };
  }, [position]);
}

/**
 * Calculate health factor for a hypothetical position
 * Useful for previewing health factor changes before transactions
 */
export function calculateHealthFactor(
  collateralValue: bigint,
  borrowValue: bigint,
  liquidationThreshold: bigint
): number {
  if (borrowValue === 0n) return Infinity;
  if (collateralValue === 0n) return 0;

  const maxBorrowValue = (collateralValue * liquidationThreshold) / 10n ** 18n;
  const healthFactor = (maxBorrowValue * 10n ** 18n) / borrowValue;

  return Number(healthFactor) / 1e18;
}

/**
 * Preview health factor after a hypothetical borrow
 */
export function usePreviewHealthFactor(
  additionalBorrow: bigint
): HealthFactorData | null {
  const { data: position } = useUserPosition();

  return useMemo(() => {
    if (!position) return null;

    const totalCollateral = position.collateralWETH;
    const newBorrowAmount = position.borrowAssets + additionalBorrow;

    // Assuming 85% LTV
    const liquidationThreshold = 85n * 10n ** 16n;

    const hf = calculateHealthFactor(
      totalCollateral,
      newBorrowAmount,
      liquidationThreshold
    );

    // Determine status
    let status: HealthStatus;
    let color: string;

    if (hf === Infinity || hf >= HEALTH_THRESHOLDS.SAFE) {
      status = "safe";
      color = "hsl(var(--success))";
    } else if (hf >= HEALTH_THRESHOLDS.WARNING) {
      status = "warning";
      color = "hsl(var(--warning))";
    } else {
      status = "danger";
      color = "hsl(var(--destructive))";
    }

    return {
      value: hf.toString(),
      numericValue: hf,
      status,
      color,
      isHealthy: hf >= HEALTH_THRESHOLDS.LIQUIDATION,
    };
  }, [position, additionalBorrow]);
}
