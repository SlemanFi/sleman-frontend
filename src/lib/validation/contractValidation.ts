/**
 * Smart Contract State Validation Utilities
 * Validation for contract-specific checks (health factor, collateral, borrow limits)
 */

import { ValidationResult } from './inputValidation';

/**
 * Validate health factor
 * Health factor < 1.0 = liquidation
 * Health factor < 1.5 = high risk
 * @param healthFactor - Current health factor
 * @returns ValidationResult
 */
export function validateHealthFactor(healthFactor: number): ValidationResult {
  if (healthFactor < 1.0) {
    return {
      isValid: false,
      error: 'Health factor below 1.0 - Position will be liquidated immediately!'
    };
  }

  if (healthFactor < 1.5) {
    return {
      isValid: true,
      warning: 'Health factor below 1.5 - High liquidation risk. Consider adding more collateral.'
    };
  }

  if (healthFactor < 2.0) {
    return {
      isValid: true,
      warning: 'Health factor is moderate. Monitor your position for price changes.'
    };
  }

  return { isValid: true };
}

/**
 * Validate borrow limit
 * @param amount - Amount user wants to borrow
 * @param limit - Maximum amount user can borrow
 * @returns ValidationResult
 */
export function validateBorrowLimit(amount: bigint, limit: bigint): ValidationResult {
  if (amount > limit) {
    return {
      isValid: false,
      error: 'Amount exceeds borrow limit. Add more collateral to borrow more.'
    };
  }

  // Warning if borrowing >80% of limit
  if (amount > (limit * 80n) / 100n) {
    return {
      isValid: true,
      warning: 'Borrowing near your limit. Small price changes could affect your health factor.'
    };
  }

  // Warning if borrowing >50% of limit
  if (amount > (limit * 50n) / 100n) {
    return {
      isValid: true,
      warning: 'Borrowing a significant portion of your limit. Monitor your position carefully.'
    };
  }

  return { isValid: true };
}

/**
 * Validate collateral ratio
 * @param collateral - Total collateral value
 * @param borrow - Total borrow value
 * @param minRatio - Minimum required collateral ratio (e.g., 1.5 for 150%)
 * @returns ValidationResult
 */
export function validateCollateralRatio(
  collateral: bigint,
  borrow: bigint,
  minRatio: number = 1.5
): ValidationResult {
  if (borrow === 0n) {
    return { isValid: true };
  }

  // Calculate ratio: collateral / borrow
  const ratio = Number(collateral) / Number(borrow);

  if (ratio < minRatio) {
    return {
      isValid: false,
      error: `Collateral ratio ${ratio.toFixed(2)} is below minimum ${minRatio.toFixed(2)}`
    };
  }

  if (ratio < minRatio * 1.2) {
    return {
      isValid: true,
      warning: 'Collateral ratio is close to minimum. Consider adding more collateral.'
    };
  }

  return { isValid: true };
}

/**
 * Validate liquidation threshold
 * @param healthFactor - Current health factor
 * @param liquidationThreshold - Threshold below which liquidation occurs
 * @returns ValidationResult
 */
export function validateLiquidationThreshold(
  healthFactor: number,
  liquidationThreshold: number = 1.0
): ValidationResult {
  if (healthFactor <= liquidationThreshold) {
    return {
      isValid: false,
      error: 'Position is at or below liquidation threshold!'
    };
  }

  const buffer = healthFactor - liquidationThreshold;
  if (buffer < 0.5) {
    return {
      isValid: true,
      warning: 'Very close to liquidation threshold. Immediate action recommended.'
    };
  }

  return { isValid: true };
}

/**
 * Validate utilization rate
 * @param utilizationRate - Current utilization rate (0-1)
 * @returns ValidationResult
 */
export function validateUtilizationRate(utilizationRate: number): ValidationResult {
  if (utilizationRate < 0 || utilizationRate > 1) {
    return {
      isValid: false,
      error: 'Invalid utilization rate'
    };
  }

  if (utilizationRate > 0.95) {
    return {
      isValid: true,
      warning: 'Pool utilization is very high. Withdrawals may be limited.'
    };
  }

  if (utilizationRate > 0.85) {
    return {
      isValid: true,
      warning: 'Pool utilization is high. Interest rates may increase.'
    };
  }

  return { isValid: true };
}

/**
 * Validate collateral amount
 * @param collateralAmount - Amount of collateral
 * @param minimumCollateral - Minimum collateral required
 * @returns ValidationResult
 */
export function validateCollateralAmount(
  collateralAmount: bigint,
  minimumCollateral: bigint = 0n
): ValidationResult {
  if (collateralAmount < minimumCollateral) {
    return {
      isValid: false,
      error: `Minimum collateral required: ${minimumCollateral.toString()}`
    };
  }

  if (collateralAmount === 0n) {
    return {
      isValid: false,
      error: 'No collateral supplied. Add collateral before borrowing.'
    };
  }

  return { isValid: true };
}
