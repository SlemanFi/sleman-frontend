"use client";

/**
 * Faucet Page
 * Claim test tokens (WETH & USDC) for development
 */

import { FaucetCard } from "@/components/faucet";
import { TOKENS } from "@/lib/contracts";
import { useAccount } from "wagmi";

// Token icons as SVG components
const WETHIcon = () => (
  <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="24" cy="24" r="24" fill="#627EEA" fillOpacity="0.2"/>
    <circle cx="24" cy="24" r="20" fill="#627EEA"/>
    <path d="M24 12V29.5L38 35.5L24 12Z" fill="white" fillOpacity="0.9"/>
    <path d="M24 12L10 35.5L24 29.5V12Z" fill="white" fillOpacity="0.6"/>
    <path d="M24 31V38L10 36L24 31Z" fill="white" fillOpacity="0.6"/>
    <path d="M24 38L38 36L24 31V38Z" fill="white" fillOpacity="0.9"/>
  </svg>
);

const USDCIcon = () => (
  <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="24" cy="24" r="24" fill="#2775CA" fillOpacity="0.2"/>
    <circle cx="24" cy="24" r="20" fill="#2775CA"/>
    <path d="M26.5 28.5C26.5 29.5 25.5 30 24 30C21 30 19.5 28.5 18 27V31.5C19.5 32.5 21.5 33 24 33C28.5 33 31 30.5 31 27C31 21 23.5 21.5 23.5 19C23.5 18 24.5 17.5 26 17.5C28.5 17.5 30 18.5 31.5 20V15.5C30 14.5 28 14 26 14C21.5 14 19 16.5 19 20C19 26 26.5 25.5 26.5 28.5Z" fill="white"/>
  </svg>
);

export default function FaucetPage() {
  const { isConnected } = useAccount();

  return (
    <div className="min-h-screen p-6 md:p-8">
      <div className="max-w-[1200px] mx-auto space-y-8">
        {/* Header Section */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold">Faucet</h1>
          <p className="text-muted-foreground">
            Claim test tokens for development on Arbitrum Sepolia
          </p>
        </div>

        {/* Network Notice */}
        <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
          <p className="text-sm text-blue-400">
            Make sure you are connected to <strong>Arbitrum Sepolia</strong> testnet.
          </p>
        </div>

        {/* Wallet Connection Notice */}
        {!isConnected && (
          <div className="p-6 rounded-xl bg-white/[0.03] border border-white/[0.08] text-center">
            <p className="text-muted-foreground mb-2">Connect your wallet to claim tokens</p>
            <p className="text-sm text-muted-foreground/60">
              You can claim WETH and USDC test tokens for development purposes
            </p>
          </div>
        )}

        {/* Faucet Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* WETH Faucet */}
          <FaucetCard
            tokenAddress={TOKENS.WETH}
            defaultClaimAmount="0.1"
            tokenLabel="Wrapped Ether"
            tokenIcon={<WETHIcon />}
          />

          {/* USDC Faucet */}
          <FaucetCard
            tokenAddress={TOKENS.USDC}
            defaultClaimAmount="100"
            tokenLabel="USD Coin"
            tokenIcon={<USDCIcon />}
          />
        </div>

        {/* Info Section */}
        <div className="p-6 rounded-xl bg-white/[0.03] border border-white/[0.08]">
          <h3 className="text-lg font-semibold mb-3">About the Faucet</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>• Claim test tokens to use on the Sleman Lending Protocol</li>
            <li>• Tokens have no real value and are for testing only</li>
            <li>• You can claim tokens multiple times for development</li>
            <li>• Transactions are processed on Arbitrum Sepolia testnet</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
