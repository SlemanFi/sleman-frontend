/**
 * Formatting Utilities
 * Helper functions for formatting numbers, dates, and blockchain data
 */

import { formatUnits, parseUnits } from "viem";
import { format as formatDate } from "date-fns";
import { UI, TOKEN_DECIMALS } from "./constants";

/**
 * Format token amount with proper decimals
 */
export function formatTokenAmount(
  amount: bigint,
  token: "WETH" | "USDC",
  compact = false
): string {
  const decimals = TOKEN_DECIMALS[token];
  const formatted = formatUnits(amount, decimals);
  const num = parseFloat(formatted);

  if (compact && num >= UI.COMPACT_NUMBER_THRESHOLD) {
    return formatCompactNumber(num);
  }

  return num.toFixed(Math.min(decimals, UI.MAX_DECIMALS_DISPLAY));
}

/**
 * Format compact numbers (1000 → 1K, 1000000 → 1M)
 */
export function formatCompactNumber(value: number): string {
  const absValue = Math.abs(value);
  const sign = value < 0 ? "-" : "";

  if (absValue >= 1_000_000_000) {
    return `${sign}${(absValue / 1_000_000_000).toFixed(2)}B`;
  }
  if (absValue >= 1_000_000) {
    return `${sign}${(absValue / 1_000_000).toFixed(2)}M`;
  }
  if (absValue >= 1_000) {
    return `${sign}${(absValue / 1_000).toFixed(2)}K`;
  }
  return `${sign}${absValue.toFixed(2)}`;
}

/**
 * Format USD value
 */
export function formatUSD(amount: bigint, compact = false): string {
  const formatted = formatUnits(amount, 18); // Assuming 18 decimals for USD values
  const num = parseFloat(formatted);

  if (compact && num >= UI.COMPACT_NUMBER_THRESHOLD) {
    return `$${formatCompactNumber(num)}`;
  }

  return `$${num.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Format percentage
 */
export function formatPercentage(value: string | number, decimals = 2): string {
  const num = typeof value === "string" ? parseFloat(value) : value;
  return `${num.toFixed(decimals)}%`;
}

/**
 * Format APY (Annual Percentage Yield)
 */
export function formatAPY(apy: string | number): string {
  const num = typeof apy === "string" ? parseFloat(apy) : apy;
  return `${num.toFixed(2)}%`;
}

/**
 * Format health factor
 */
export function formatHealthFactor(healthFactor: string): string {
  const hf = parseFloat(healthFactor);

  if (hf >= 999999) return "∞";
  if (hf >= 100) return hf.toFixed(0);
  if (hf >= 10) return hf.toFixed(1);
  return hf.toFixed(2);
}

/**
 * Get health factor color
 */
export function getHealthFactorColor(healthFactor: string): string {
  const hf = parseFloat(healthFactor);

  if (hf >= 999999 || hf >= 2.0) return "text-success";
  if (hf >= 1.5) return "text-warning";
  return "text-error";
}

/**
 * Get health factor status
 */
export function getHealthFactorStatus(
  healthFactor: string
): "safe" | "warning" | "danger" {
  const hf = parseFloat(healthFactor);

  if (hf >= 999999 || hf >= 2.0) return "safe";
  if (hf >= 1.5) return "warning";
  return "danger";
}

/**
 * Format timestamp to readable date
 */
export function formatTimestamp(timestamp: bigint): string {
  const date = new Date(Number(timestamp) * 1000);
  return formatDate(date, "MMM dd, yyyy HH:mm");
}

/**
 * Format relative time (e.g., "2 hours ago")
 */
export function formatRelativeTime(timestamp: bigint): string {
  const date = new Date(Number(timestamp) * 1000);
  const now = new Date();
  const diff = now.getTime() - date.getTime();

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return `${seconds}s ago`;
}

/**
 * Format address (shortened)
 */
export function formatAddress(address: string, chars = 4): string {
  if (!address) return "";
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
}

/**
 * Format transaction hash (shortened)
 */
export function formatTxHash(hash: string, chars = 6): string {
  return formatAddress(hash, chars);
}

/**
 * Parse user input to bigint with proper decimals
 */
export function parseTokenInput(
  value: string,
  token: "WETH" | "USDC"
): bigint {
  const decimals = TOKEN_DECIMALS[token];
  return parseUnits(value, decimals);
}

/**
 * Calculate shares to assets
 */
export function sharesToAssets(
  shares: bigint,
  totalAssets: bigint,
  totalShares: bigint
): bigint {
  if (totalShares === 0n) return 0n;
  return (shares * totalAssets) / totalShares;
}

/**
 * Calculate assets to shares
 */
export function assetsToShares(
  assets: bigint,
  totalAssets: bigint,
  totalShares: bigint
): bigint {
  if (totalShares === 0n) return assets;
  if (totalAssets === 0n) return assets;
  return (assets * totalShares) / totalAssets;
}

/**
 * Validate numeric input
 */
export function validateNumericInput(value: string): boolean {
  if (!value) return false;
  const num = parseFloat(value);
  return !isNaN(num) && num > 0;
}
