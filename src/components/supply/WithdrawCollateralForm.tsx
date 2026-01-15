"use client";

/**
 * Withdraw Collateral Form
 * Form for withdrawing WETH collateral from the lending pool
 */

import { useState, useMemo, useEffect } from "react";
import { useAccount, useChainId } from "wagmi";
import { parseUnits, formatUnits } from "viem";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/FormError";
import { useWithdrawCollateral } from "@/hooks/useLendingPool";
import { useUserPosition } from "@/hooks/useUserPosition";
import { useHealthFactor, calculateHealthFactor } from "@/hooks/useHealthFactor";
import { TOKENS } from "@/lib/contracts";
import { TOKEN_DECIMALS } from "@/lib/constants";
import { validateAmount } from "@/lib/validation/inputValidation";
import { validateNetwork, validateWalletConnection } from "@/lib/validation/networkValidation";
import { Check, Loader2, TrendingUp, AlertTriangle } from "lucide-react";

export function WithdrawCollateralForm() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const [amount, setAmount] = useState("");
  const [touched, setTouched] = useState(false);

  const decimals = TOKEN_DECIMALS.WETH;
  const liquidationThreshold = 85n * 10n ** 16n; // 85% as 18 decimal precision

  // Hooks
  const { data: position } = useUserPosition();
  const healthFactor = useHealthFactor();
  const { withdrawCollateral, isPending, isConfirming, isSuccess, hash, error } = useWithdrawCollateral();

  // User's collateral balance
  const userCollateral = position?.collateralWETH || 0n;
  const currentBorrow = position?.borrowAssets || 0n;

  // Parse amount to bigint
  const amountBigInt = useMemo(() => {
    if (!amount || amount === "") return 0n;
    try {
      return parseUnits(amount, decimals);
    } catch {
      return 0n;
    }
  }, [amount, decimals]);

  // Calculate projected health factor after withdrawal
  const projectedHealthFactor = useMemo(() => {
    if (!position || amountBigInt === 0n) return healthFactor?.numericValue ?? Infinity;
    const newCollateralValue = userCollateral - amountBigInt;
    return calculateHealthFactor(newCollateralValue, currentBorrow, liquidationThreshold);
  }, [position, amountBigInt, userCollateral, currentBorrow, healthFactor]);

  // Validation
  const walletValidation = validateWalletConnection(address);
  const networkValidation = validateNetwork(chainId);
  const amountValidation = validateAmount(amount, decimals);
  const hasEnoughCollateral = amountBigInt <= userCollateral;

  // Safety check: block withdrawal if health factor would drop below 1.5
  // Allow full withdrawal if no debt exists
  const isUnsafeWithdrawal = currentBorrow > 0n && projectedHealthFactor < 1.5;
  const canSubmit = isConnected &&
                    amountBigInt > 0n &&
                    hasEnoughCollateral &&
                    !isUnsafeWithdrawal &&
                    !isPending &&
                    !isConfirming &&
                    walletValidation.isValid &&
                    networkValidation.isValid &&
                    amountValidation.isValid;

  const handleMaxClick = () => {
    if (userCollateral > 0n) {
      // If no debt, allow full withdrawal
      if (currentBorrow === 0n) {
        const formatted = formatUnits(userCollateral, decimals);
        setAmount(formatted);
      } else {
        // Calculate max safe withdrawal based on health factor
        // We want HF >= 1.5 after withdrawal
        // HF = (collateral * LT) / borrow >= 1.5
        // collateral >= (borrow * 1.5) / LT
        const minCollateralNeeded = (currentBorrow * 15n * 10n ** 17n) / liquidationThreshold;
        const maxWithdraw = userCollateral - minCollateralNeeded;
        if (maxWithdraw > 0n) {
          const formatted = formatUnits(maxWithdraw, decimals);
          setAmount(formatted);
        }
      }
      setTouched(true);
    }
  };

  const handleWithdraw = async () => {
    if (!canSubmit) return;
    try {
      await withdrawCollateral(amountBigInt, TOKENS.WETH);
      setAmount("");
      setTouched(false);
    } catch (err) {
      console.error("Withdraw error:", err);
    }
  };

  // Reset form on success
  useEffect(() => {
    if (isSuccess && amount !== "") {
      const timer = setTimeout(() => {
        setAmount("");
        setTouched(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isSuccess, amount]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Withdraw Collateral</CardTitle>
        <CardDescription>
          Withdraw your WETH collateral from the lending pool
        </CardDescription>
      </CardHeader>

      <CardContent>
        {/* Network Validation Error */}
        {!networkValidation.isValid && (
          <FormError message={networkValidation.error!} className="mb-16" />
        )}

        {/* Your Collateral Position */}
        <div className="mb-24 p-16 border border-border bg-card/50 rounded-lg">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              Your Collateral
            </span>
            <span className="text-xl font-bold font-mono text-foreground">
              {userCollateral > 0n
                ? parseFloat(formatUnits(userCollateral, decimals)).toFixed(4)
                : "0.0000"} WETH
            </span>
          </div>
        </div>

        {/* Amount Input */}
        <div className="mb-24">
          <div className="flex items-center justify-between mb-8">
            <label className="text-sm font-medium">Amount to Withdraw</label>
            {userCollateral > 0n && (
              <span className="text-xs text-muted-foreground">
                Available: {parseFloat(formatUnits(userCollateral, decimals)).toFixed(4)} WETH
              </span>
            )}
          </div>
          <div className="relative">
            <input
              type="text"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setTouched(true);
              }}
              onBlur={() => setTouched(true)}
              placeholder="0.0"
              className={`input pr-64 ${
                touched && (!amountValidation.isValid || !hasEnoughCollateral) ? 'border-destructive' : ''
              }`}
              disabled={!isConnected || isPending || isConfirming || userCollateral === 0n}
            />
            <button
              onClick={handleMaxClick}
              className="absolute right-12 top-1/2 -translate-y-1/2 text-xs font-semibold text-primary hover:text-primary-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={userCollateral === 0n || isPending || isConfirming}
            >
              MAX
            </button>
          </div>

          {/* Validation Messages */}
          {touched && amountValidation.error && (
            <FormError message={amountValidation.error} />
          )}
          {touched && amountValidation.isValid && !hasEnoughCollateral && (
            <FormError message="Insufficient collateral balance" />
          )}
        </div>

        {/* Health Factor Preview */}
        {touched && amountBigInt > 0n && amountValidation.isValid && hasEnoughCollateral && currentBorrow > 0n && (
          <div className={`mb-24 p-16 border-2 rounded-lg animate-in slide-in-from-top-1 ${
            isUnsafeWithdrawal
              ? 'border-destructive/30 bg-destructive/10'
              : projectedHealthFactor < 2.0
              ? 'border-warning/30 bg-warning/10'
              : 'border-primary/20 bg-primary/5'
          }`}>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground flex items-center gap-2">
                {isUnsafeWithdrawal && <AlertTriangle className="h-4 w-4 text-destructive" />}
                New Health Factor
              </span>
              <span className={`font-mono text-lg font-semibold ${
                isUnsafeWithdrawal
                  ? 'text-destructive'
                  : projectedHealthFactor < 2.0
                  ? 'text-warning'
                  : 'text-primary'
              }`}>
                {projectedHealthFactor === Infinity ? "∞" : projectedHealthFactor.toFixed(2)}
              </span>
            </div>
            {isUnsafeWithdrawal && (
              <p className="text-xs text-destructive mt-8">
                Withdrawing this amount would make your position unsafe. Please reduce the amount.
              </p>
            )}
          </div>
        )}

        {/* No Collateral Warning */}
        {isConnected && userCollateral === 0n && (
          <div className="mb-24 p-16 border border-border bg-muted/10 rounded-lg">
            <p className="text-sm text-muted-foreground text-center">
              You don&apos;t have any collateral to withdraw
            </p>
          </div>
        )}

        {/* Action Button */}
        {!isConnected ? (
          <div className="text-center text-sm text-muted-foreground py-12 bg-muted/5 rounded-lg">
            Connect your wallet to withdraw collateral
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
              <span>Withdraw WETH</span>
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
              Collateral withdrawn successfully!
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
                ? "Transaction reverted. Please check your health factor and try again."
                : error.message || "Transaction failed"}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
