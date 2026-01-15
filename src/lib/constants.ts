/**
 * Application Constants
 * Global constants for the Sleman Lending Protocol dApp
 */

// Health Factor Thresholds
export const HEALTH_THRESHOLDS = {
  LIQUIDATION: 1.0,
  WARNING: 1.5,
  SAFE: 2.0,
} as const;

// Transaction Types (matching indexer)
export const TX_TYPES = {
  SUPPLY_COLLATERAL: "SupplyCollateral",
  WITHDRAW_COLLATERAL: "WithdrawCollateral",
  SUPPLY_LIQUIDITY: "SupplyLiquidity",
  WITHDRAW_LIQUIDITY: "WithdrawLiquidity",
  BORROW: "Borrow",
  REPAY: "Repay",
  REPAY_WITH_COLLATERAL: "RepayWithCollateral",
  LIQUIDATION: "Liquidation",
} as const;

// Token Decimals
export const TOKEN_DECIMALS = {
  WETH: 18,
  USDC: 6,
} as const;

// Default Values
export const DEFAULTS = {
  SLIPPAGE: 0.5, // 0.5%
  GAS_LIMIT_MULTIPLIER: 1.2, // 20% buffer
  REFETCH_INTERVAL: 5000, // 5 seconds
  LIQUIDATION_THRESHOLD: 0.85, // 85% LTV
} as const;

// Arbitrum Sepolia Chain Info
export const CHAIN_INFO = {
  id: 421614,
  name: "Arbitrum Sepolia",
  explorer: "https://sepolia.arbiscan.io",
  rpcUrl: "https://sepolia-rollup.arbitrum.io/rpc",
} as const;

// UI Constants
export const UI = {
  MAX_DECIMALS_DISPLAY: 6,
  COMPACT_NUMBER_THRESHOLD: 1000,
} as const;
