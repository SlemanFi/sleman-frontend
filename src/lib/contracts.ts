/**
 * Contract Addresses and ABIs
 * Sleman Lending Protocol on Arbitrum Sepolia
 */

// Contract addresses (all lowercase for consistency)
export const CONTRACTS = {
  LENDING_POOL: "0x4d555293e61f1b4A3e629317c3d8A831b00640F8" as const,
  LENDING_POOL_STORAGE: "0xED1512A416aE8f80dEeC4A54f012887B0Ba925f0" as const,
  ROUTER: "0x7ADc51f6B31970eE76a79C7Ccd21B4b7B83d2B71" as const,
  TOKEN_DATA_STREAM: "0x32b2F37c753F9d0fb8C76D8c9EB2136f0af07d88" as const,
  IS_HEALTHY: "0x76d0CcaE86841BcB6d782b20944f204D0C54fF5a" as const,
  INTEREST_RATE_MODEL: "0x5BdfEfffd9FFc0753f3A694DA6EaB6a6B162364f" as const,
} as const;

// Token addresses
export const TOKENS = {
  WETH: "0x2ce1d669604f0de603fe0293e5cfe06c0aca1b9e" as const,
  USDC: "0xc5da3a4443370c017812f6c95cd9d31e20106db8" as const,
} as const;

// ABIs matching actual contract signatures from sleman-sc/src/LendingPool.sol
export const LendingPoolABI = [
  {
    type: "function",
    name: "supplyCollateral",
    inputs: [
      { name: "_amount", type: "uint256" },
      { name: "_token", type: "address" },
    ],
    outputs: [],
    stateMutability: "payable", // Contract is payable for native token support
  },
  {
    type: "function",
    name: "withdrawCollateral",
    inputs: [
      { name: "_amount", type: "uint256" },
      { name: "_token", type: "address" },
    ],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "supplyLiquidity",
    inputs: [
      { name: "_amount", type: "uint256" },
    ],
    outputs: [],
    stateMutability: "payable",
  },
  {
    type: "function",
    name: "withdrawLiquidity",
    inputs: [
      { name: "_shares", type: "uint256" },
    ],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "borrow",
    inputs: [
      { name: "_amount", type: "uint256" },
    ],
    outputs: [],
    stateMutability: "payable",
  },
  {
    type: "function",
    name: "repay",
    inputs: [
      { name: "_shares", type: "uint256" },
    ],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "repayWithCollateral",
    inputs: [
      { name: "_collateralAmount", type: "uint256" },
      { name: "_collateralToken", type: "address" },
      { name: "_stable", type: "bool" },
      { name: "_minAmountOut", type: "uint256" },
    ],
    outputs: [],
    stateMutability: "nonpayable",
  },
] as const;

export const LendingPoolStorageABI = [
  {
    type: "function",
    name: "userCollateral",
    inputs: [
      { name: "user", type: "address" },
      { name: "token", type: "address" },
    ],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "userSupplyShares",
    inputs: [{ name: "user", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "userBorrowShares",
    inputs: [{ name: "user", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "totalSupplyShares",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "totalSupplyAssets",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "totalBorrowShares",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "totalBorrowAssets",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "totalReserves",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
] as const;

export const InterestRateModelABI = [
  {
    type: "function",
    name: "calculateBorrowRate",
    inputs: [{ name: "lendingPoolStorage", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "baseRate",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "optimalUtilization",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "rateAtOptimal",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
] as const;

// ERC20 ABI (for token approvals)
export const ERC20_ABI = [
  {
    type: "function",
    name: "approve",
    inputs: [
      { name: "spender", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    outputs: [{ name: "", type: "bool" }],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "allowance",
    inputs: [
      { name: "owner", type: "address" },
      { name: "spender", type: "address" },
    ],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "balanceOf",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "decimals",
    inputs: [],
    outputs: [{ name: "", type: "uint8" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "symbol",
    inputs: [],
    outputs: [{ name: "", type: "string" }],
    stateMutability: "view",
  },
] as const;

// Faucet ABI for minting mock tokens
export const FAUCET_ABI = [
  {
    type: "function",
    name: "mint",
    inputs: [
      { name: "_to", type: "address" },
      { name: "_amount", type: "uint256" },
    ],
    outputs: [],
    stateMutability: "nonpayable",
  },
] as const;
