"use client";

/**
 * Withdraw Liquidity Form
 * Form for withdrawing USDC liquidity from the pool
 */

import { useState, useMemo, useEffect } from "react";
import { useAccount, useChainId } from "wagmi";
import { parseUnits, formatUnits } from "viem";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/FormError";
import { useWithdrawLiquidity } from "@/hooks/useLendingPool";
import { useUserPosition } from "@/hooks/useUserPosition";
import { useLatestProtocolMetrics } from "@/hooks/useProtocolMetrics";
import { TOKEN_DECIMALS } from "@/lib/constants";
import { validateAmount } from "@/lib/validation/inputValidation";
import { validateNetwork, validateWalletConnection } from "@/lib/validation/networkValidation";
import { Check, Loader2, TrendingDown } from "lucide-react";

export function WithdrawLiquidityForm() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const [shares, setShares] = useState("");
  const [touched, setTouched] = useState(false);

  const decimals = TOKEN_DECIMALS.USDC;

  // Hooks
  const { data: position } = useUserPosition();
  const { data: metrics } = useLatestProtocolMetrics();
  const { withdrawLiquidity, isPending, isConfirming, isSuccess, hash, error } = useWithdrawLiquidity();

  // User's supply shares
  const userShares = position?.supplyShares || 0n;

  // Parse shares to bigint
  const sharesBigInt = useMemo(() => {
    if (!shares || shares === "") return 0n;
    try {
      return parseUnits(shares, decimals);
    } catch {
      return 0n;
    }
  }, [shares, decimals]);

  // Calculate estimated USDC to receive
  const estimatedUsdc = useMemo(() => {
    if (!sharesBigInt || sharesBigInt === 0n || !metrics) return 0n;
    const totalShares = metrics.totalSupplyShares;
    const totalAssets = metrics.totalSupplyAssets;
    if (totalShares === 0n) return sharesBigInt;
    return (sharesBigInt * totalAssets) / totalShares;
  }, [sharesBigInt, metrics]);

  // Validation
  const walletValidation = validateWalletConnection(address);
  const networkValidation = validateNetwork(chainId);
  const amountValidation = validateAmount(shares, decimals);
  const hasEnoughShares = sharesBigInt <= userShares;

  const hasError = !walletValidation.isValid ||
                   !networkValidation.isValid ||
                   (touched && !amountValidation.isValid) ||
                   (touched && !hasEnoughShares);

  const canSubmit = isConnected &&
                    sharesBigInt > 0n &&
                    hasEnoughShares &&
                    !isPending &&
                    !isConfirming &&
                    !hasError;

  const handleMaxClick = () => {
    if (userShares > 0n) {
      const formatted = formatUnits(userShares, decimals);
      setShares(formatted);
      setTouched(true);
    }
  };

  const handleWithdraw = async () => {
    if (!canSubmit) return;
    try {
      await withdrawLiquidity(sharesBigInt);
      setShares("");
      setTouched(false);
    } catch (err) {
      console.error("Withdraw error:", err);
    }
  };

  // Reset form on success
  useEffect(() => {
    if (isSuccess && shares !== "") {
      const timer = setTimeout(() => {
        setShares("");
        setTouched(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isSuccess, shares]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Withdraw Liquidity</CardTitle>
        <CardDescription>
          Withdraw your supplied USDC from the pool
        </CardDescription>
      </CardHeader>

      <CardContent>
        {/* Network Validation Error */}
        {!networkValidation.isValid && (
          <FormError message={networkValidation.error!} className="mb-16" />
        )}

        {/* Your Position */}
        <div className="mb-24 p-16 border border-border bg-card/50 rounded-lg">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground flex items-center gap-2">
              <TrendingDown className="h-4 w-4 text-primary" />
              Your Supply Position
            </span>
            <span className="text-xl font-bold font-mono text-foreground">
              ${position?.supplyAssets ? (Number(position.supplyAssets) / 1e6).toFixed(2) : "0.00"}
            </span>
          </div>
        </div>

        {/* Shares Input */}
        <div className="mb-24">
          <div className="flex items-center justify-between mb-8">
            <label className="text-sm font-medium">Shares to Withdraw</label>
            {userShares > 0n && (
              <span className="text-xs text-muted-foreground">
                Available: {parseFloat(formatUnits(userShares, decimals)).toFixed(4)} shares
              </span>
            )}
          </div>
          <div className="relative">
            <input
              type="text"
              value={shares}
              onChange={(e) => {
                setShares(e.target.value);
                setTouched(true);
              }}
              onBlur={() => setTouched(true)}
              placeholder="0.0"
              className={`input pr-64 ${
                touched && (!amountValidation.isValid || !hasEnoughShares) ? 'border-destructive' : ''
              }`}
              disabled={!isConnected || isPending || isConfirming || userShares === 0n}
            />
            <button
              onClick={handleMaxClick}
              className="absolute right-12 top-1/2 -translate-y-1/2 text-xs font-semibold text-primary hover:text-primary-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={userShares === 0n || isPending || isConfirming}
            >
              MAX
            </button>
          </div>

          {/* Validation Messages */}
          {touched && amountValidation.error && (
            <FormError message={amountValidation.error} />
          )}
          {touched && amountValidation.isValid && !hasEnoughShares && (
            <FormError message="Insufficient shares balance" />
          )}
        </div>

        {/* Estimated USDC to Receive */}
        {sharesBigInt > 0n && amountValidation.isValid && hasEnoughShares && (
          <div className="mb-24 p-16 border-2 border-primary/20 bg-primary/5 rounded-lg animate-in slide-in-from-top-1">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">You will receive (estimated)</span>
              <span className="font-mono text-lg font-semibold text-primary">
                ~{(Number(estimatedUsdc) / 1e6).toFixed(2)} USDC
              </span>
            </div>
          </div>
        )}

        {/* No Position Warning */}
        {isConnected && userShares === 0n && (
          <div className="mb-24 p-16 border border-border bg-muted/10 rounded-lg">
            <p className="text-sm text-muted-foreground text-center">
              You don&apos;t have any liquidity to withdraw
            </p>
          </div>
        )}

        {/* Action Button */}
        {!isConnected ? (
          <div className="text-center text-sm text-muted-foreground py-12 bg-muted/5 rounded-lg">
            Connect your wallet to withdraw liquidity
          </div>
        ) : (
          <Button
            onClick={handleWithdraw}
            disabled={!canSubmit}
            className="w-full"
            variant="arbitrum"
          >
            {isPending || isConfirming ? (
              <>
                <Loader2 className="animate-spin" />
                <span>Withdrawing...</span>
              </>
            ) : isSuccess ? (
              <>
                <Check />
                <span>Success!</span>
              </>
            ) : (
              <span>Withdraw USDC</span>
            )}
          </Button>
        )}

        {/* Transaction Status */}
        {isConfirming && (
          <div className="mt-16 p-12 border-2 border-warning/30 bg-warning/10 rounded-lg animate-in slide-in-from-top-1">
            <p className="text-sm text-warning font-medium flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Confirming transaction...
            </p>
          </div>
        )}
        {isSuccess && hash && (
          <div className="mt-16 p-12 border border-primary/30 bg-primary/10 rounded-lg animate-in slide-in-from-top-1">
            <p className="text-sm text-primary font-medium flex items-center gap-2">
              <Check className="h-4 w-4" />
              Liquidity withdrawn successfully!
            </p>
            <a
              href={`https://sepolia.arbiscan.io/tx/${hash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-primary/80 hover:text-primary underline mt-4 inline-block"
            >
              View transaction ↗
            </a>
          </div>
        )}
        {error && (
          <div className="mt-16 p-12 border-2 border-destructive/30 bg-destructive/10 rounded-lg animate-in slide-in-from-top-1">
            <p className="text-sm text-destructive font-medium">
              {error.message?.includes("User rejected")
                ? "Transaction cancelled by user"
                : error.message?.includes("Internal JSON-RPC")
                ? "Transaction reverted. Please check your balance and try again."
                : error.message || "Transaction failed"}
            </p>
            {error.message && !error.message.includes("User rejected") && (
              <details className="mt-2">
                <summary className="text-xs text-destructive/70 cursor-pointer">
                  Technical details
                </summary>
                <pre className="mt-1 text-xs text-destructive/60 overflow-auto max-h-32">
                  {error.message}
                </pre>
              </details>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
