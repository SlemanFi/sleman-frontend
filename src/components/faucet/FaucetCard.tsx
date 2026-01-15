"use client";

import React, { useState, useEffect } from "react";
import { parseUnits } from "viem";
import { useAccount } from "wagmi";
import { ActionButton } from "@/components/ui/ActionButton";
import GlassSurface from "@/components/reactbits/GlassSurface";
import { useFaucetClaim, useTokenBalance, useTokenDecimals, useTokenSymbol } from "@/hooks/useFaucet";

interface FaucetCardProps {
  tokenAddress: `0x${string}`;
  defaultClaimAmount: string;
  tokenLabel: string;
  tokenIcon?: React.ReactNode;
}

export function FaucetCard({
  tokenAddress,
  defaultClaimAmount,
  tokenLabel,
  tokenIcon,
}: FaucetCardProps) {
  const { address, isConnected } = useAccount();
  const { claim, isPending, isConfirming, isSuccess, hash } = useFaucetClaim();
  const { data: balance } = useTokenBalance(tokenAddress);
  const { data: decimals } = useTokenDecimals(tokenAddress);
  const { data: symbol } = useTokenSymbol(tokenAddress);

  const [claimAmount, setClaimAmount] = useState(defaultClaimAmount);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error" | "info";
    message: string;
  } | null>(null);

  // Reset status after successful claim
  useEffect(() => {
    if (isSuccess && hash) {
      setStatusMessage({
        type: "success",
        message: `Successfully claimed ${claimAmount} ${symbol || "tokens"}!`,
      });
      // Clear success message after 5 seconds
      const timer = setTimeout(() => setStatusMessage(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [isSuccess, hash, claimAmount, symbol]);

  const handleClaim = async () => {
    if (!isConnected) {
      setStatusMessage({
        type: "error",
        message: "Please connect your wallet first",
      });
      return;
    }

    if (!decimals) {
      setStatusMessage({
        type: "error",
        message: "Unable to fetch token decimals",
      });
      return;
    }

    try {
      setStatusMessage({
        type: "info",
        message: "Confirm transaction in your wallet...",
      });

      const amountInWei = parseUnits(claimAmount, decimals as number);
      await claim(tokenAddress, amountInWei);
    } catch (err: any) {
      console.error("[Claim Error]", err);
      setStatusMessage({
        type: "error",
        message: err?.message || "Failed to claim tokens. Please try again.",
      });
    }
  };

  const formatBalance = () => {
    if (!balance || !decimals) return "0.00";
    const formatted = Number(balance) / Number(10n ** BigInt(decimals as number));
    return formatted.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    });
  };

  const isLoading = isPending || isConfirming;

  return (
    <GlassSurface intensity="medium" className="p-6">
      {/* Token Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          {tokenIcon || (
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
              <span className="text-lg font-bold text-primary">
                {symbol?.slice(0, 2) || "TK"}
              </span>
            </div>
          )}
          <div>
            <h3 className="text-xl font-semibold">{tokenLabel}</h3>
            <p className="text-sm text-muted-foreground">{symbol || "Token"}</p>
          </div>
        </div>
      </div>

      {/* Balance Display */}
      <div className="mb-6 p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
        <p className="text-xs text-muted-foreground mb-1">Your Balance</p>
        <p className="text-2xl font-bold">
          {formatBalance()} {symbol}
        </p>
      </div>

      {/* Claim Amount Input */}
      <div className="mb-4">
        <label className="text-sm text-muted-foreground mb-2 block">
          Claim Amount
        </label>
        <input
          type="text"
          value={claimAmount}
          onChange={(e) => setClaimAmount(e.target.value)}
          className="w-full px-4 py-3 rounded-xl bg-white/[0.02] border border-white/[0.08] focus:border-primary/50 focus:outline-none transition-colors"
          placeholder="Enter amount"
          disabled={isLoading}
        />
      </div>

      {/* Status Message */}
      {statusMessage && (
        <div
          className={`mb-4 p-3 rounded-lg text-sm ${
            statusMessage.type === "success"
              ? "bg-green-500/10 text-green-400 border border-green-500/20"
              : statusMessage.type === "error"
              ? "bg-red-500/10 text-red-400 border border-red-500/20"
              : "bg-blue-500/10 text-blue-400 border border-blue-500/20"
          }`}
        >
          {statusMessage.message}
        </div>
      )}

      {/* Claim Button */}
      <ActionButton
        onClick={handleClaim}
        disabled={isLoading || !isConnected}
        fullWidth
        variant="primary"
      >
        {isLoading ? (
          <>
            <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            <span>{isConfirming ? "Confirming..." : "Claiming..."}</span>
          </>
        ) : !isConnected ? (
          <span>Connect Wallet to Claim</span>
        ) : (
          <span>Claim {claimAmount} {symbol}</span>
        )}
      </ActionButton>

      {/* Transaction Link */}
      {isSuccess && hash && (
        <div className="mt-4 text-center">
          <a
            href={`https://sepolia.arbiscan.io/tx/${hash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-primary hover:underline"
          >
            View transaction
          </a>
        </div>
      )}
    </GlassSurface>
  );
}

export default FaucetCard;
