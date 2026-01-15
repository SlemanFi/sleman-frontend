"use client";

/**
 * Borrow Form
 * Form for borrowing USDC against collateral with comprehensive health factor validation
 */

import { useState, useMemo, useEffect } from "react";
import { useAccount, useChainId } from "wagmi";
import { parseUnits, formatUnits } from "viem";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/FormError";
import { FormWarning } from "@/components/ui/FormWarning";
import { useBorrow } from "@/hooks/useLendingPool";
import { useUserPosition } from "@/hooks/useUserPosition";
import { useLatestProtocolMetrics } from "@/hooks/useProtocolMetrics";
import { useHealthFactor } from "@/hooks/useHealthFactor";
import { TOKENS } from "@/lib/contracts";
import { formatTokenAmount } from "@/lib/format";
import { TOKEN_DECIMALS, DEFAULTS } from "@/lib/constants";
import { validateAmount } from "@/lib/validation/inputValidation";
import { validateBorrowLimit, validateHealthFactor, validateCollateralAmount } from "@/lib/validation/contractValidation";
import { validateNetwork, validateWalletConnection } from "@/lib/validation/networkValidation";
import { Check, Loader2, AlertTriangle, TrendingUp, TrendingDown } from "lucide-react";

export function BorrowForm() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const [amount, setAmount] = useState("");
  const [touched, setTouched] = useState(false);

  const tokenAddress = TOKENS.USDC;
  const decimals = TOKEN_DECIMALS.USDC;

  // Hooks
  const { data: position } = useUserPosition();
  const { data: protocolMetrics } = useLatestProtocolMetrics();
  const healthData = useHealthFactor();
  const { borrow, isPending, isConfirming, isSuccess, hash, error } = useBorrow();

  // Parse amount to bigint
  const amountBigInt = useMemo(() => {
    if (!amount || amount === "") return 0n;
    try {
      return parseUnits(amount, decimals);
    } catch {
      return 0n;
    }
  }, [amount, decimals]);

  // Calculate borrow limit
  const borrowLimit = useMemo(() => {
    if (!position) return 0n;

    const collateralWETH = position.collateralWETH || 0n;

    // Simplified: 1 WETH = 3000 USDC (in production, use oracle)
    const wethValue = (collateralWETH * BigInt(3000 * 10 ** decimals)) / BigInt(10 ** 18);
    const totalCollateralValue = wethValue;

    // Apply LTV (85%)
    const ltv = BigInt(Math.floor(DEFAULTS.LIQUIDATION_THRESHOLD * 100));
    const maxBorrow = (totalCollateralValue * ltv) / 100n;

    const currentBorrow = position.borrowAssets || 0n;
    const available = maxBorrow > currentBorrow ? maxBorrow - currentBorrow : 0n;

    return available;
  }, [position, decimals]);

  // Current health factor
  const currentHealthFactor = useMemo(() => {
    if (!healthData) return null;
    return healthData.numericValue;
  }, [healthData]);

  // Calculate health factor after borrow
  const healthFactorAfterBorrow = useMemo(() => {
    if (!position || amountBigInt === 0n) return null;

    const currentBorrow = position.borrowAssets || 0n;
    const newBorrow = currentBorrow + amountBigInt;

    if (newBorrow === 0n) return Infinity;

    const collateralWETH = position.collateralWETH || 0n;
    const wethValue = (collateralWETH * 3000n * BigInt(10 ** decimals)) / BigInt(10 ** 18);
    const totalCollateralValue = wethValue;

    const ltv = BigInt(Math.floor(DEFAULTS.LIQUIDATION_THRESHOLD * 100));
    const maxBorrow = (totalCollateralValue * ltv) / 100n;

    if (newBorrow === 0n) return Infinity;
    const hf = (maxBorrow * 100n) / newBorrow;

    return Number(hf) / 100;
  }, [position, amountBigInt, decimals]);

  // Validation
  const walletValidation = validateWalletConnection(address);
  const networkValidation = validateNetwork(chainId);
  const amountValidation = validateAmount(amount, decimals);
  const totalCollateral = position ? (position.collateralWETH || 0n) : 0n;
  const collateralValidation = validateCollateralAmount(totalCollateral);
  const borrowLimitValidation = amountBigInt > 0n ? validateBorrowLimit(amountBigInt, borrowLimit) : { isValid: true };
  const healthFactorValidation = healthFactorAfterBorrow !== null ? validateHealthFactor(healthFactorAfterBorrow) : { isValid: true };

  const hasError = !walletValidation.isValid ||
                   !networkValidation.isValid ||
                   !collateralValidation.isValid ||
                   (touched && !amountValidation.isValid) ||
                   (touched && !borrowLimitValidation.isValid) ||
                   (touched && !healthFactorValidation.isValid);

  // Pre-transaction validation checks
  const canBorrowCheck = useMemo(() => {
    if (!position) return { canBorrow: false, reason: 'Loading position data...' };

    // Check if user has collateral
    if (position.collateralWETH === 0n) {
      return { canBorrow: false, reason: 'No collateral supplied. Please supply WETH first.' };
    }

    // Check if pool has liquidity (using protocol metrics)
    if (!protocolMetrics) return { canBorrow: true, reason: undefined }; // Skip if metrics not loaded yet

    const availableLiquidity = protocolMetrics.totalSupplyAssets - protocolMetrics.totalBorrowAssets;
    if (availableLiquidity <= 0n) {
      return { canBorrow: false, reason: 'Pool has no available liquidity.' };
    }

    // Check if borrow amount exceeds available liquidity
    if (amountBigInt > 0n && amountBigInt > availableLiquidity) {
      return {
        canBorrow: false,
        reason: `Insufficient liquidity. Available: ${formatUnits(availableLiquidity, decimals)} USDC`
      };
    }

    return { canBorrow: true, reason: undefined };
  }, [position, protocolMetrics, amountBigInt, decimals]);

  const hasCollateral = position && position.collateralWETH > 0n;
  const canSubmit = isConnected &&
                    amountBigInt > 0n &&
                    hasCollateral &&
                    !isPending &&
                    !isConfirming &&
                    !hasError &&
                    healthFactorValidation.isValid &&
                    canBorrowCheck.canBorrow;

  const handleMaxClick = () => {
    if (borrowLimit > 0n) {
      const formatted = formatUnits(borrowLimit, decimals);
      setAmount(formatted);
      setTouched(true);
    }
  };

  const handleBorrow = async () => {
    if (!canSubmit) return;
    try {
      await borrow(amountBigInt);
      setAmount("");
      setTouched(false);
    } catch (err) {
      console.error("Borrow error:", err);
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
        <CardTitle>Borrow</CardTitle>
        <CardDescription>
          Borrow USDC against your collateral
        </CardDescription>
      </CardHeader>

      <CardContent>
        {/* Network Validation Error */}
        {!networkValidation.isValid && (
          <FormError message={networkValidation.error!} className="mb-16" />
        )}

        {/* Borrow Limit Display */}
        <div className="mb-24 p-16 border-2 border-primary/30 bg-primary/5 rounded-lg">
          <div className="flex items-center justify-between mb-8">
            <span className="text-sm text-muted-foreground">Available to Borrow</span>
            <span className="text-xl font-bold font-mono text-primary">
              {formatTokenAmount(borrowLimit, "USDC", true)}
            </span>
          </div>
          {position && position.borrowAssets > 0n && (
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Currently Borrowed</span>
              <span className="font-mono">
                {formatTokenAmount(position.borrowAssets, "USDC", true)}
              </span>
            </div>
          )}
        </div>

        {/* Warning if no collateral */}
        {!hasCollateral && (
          <FormWarning message="No collateral supplied. Supply WETH first to enable borrowing." className="mb-24" />
        )}

        {/* Amount Input */}
        <div className="mb-24">
          <div className="flex items-center justify-between mb-8">
            <label className="text-sm font-medium">Amount (USDC)</label>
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
                touched && (!amountValidation.isValid || !borrowLimitValidation.isValid) ? 'border-destructive' : ''
              }`}
              disabled={!isConnected || !hasCollateral || isPending || isConfirming}
            />
            <button
              onClick={handleMaxClick}
              className="absolute right-12 top-1/2 -translate-y-1/2 text-xs font-semibold text-primary hover:text-primary-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={!hasCollateral || borrowLimit === 0n || isPending || isConfirming}
            >
              MAX
            </button>
          </div>

          {/* Validation Messages */}
          {touched && amountValidation.error && (
            <FormError message={amountValidation.error} />
          )}
          {touched && amountValidation.isValid && borrowLimitValidation.error && (
            <FormError message={borrowLimitValidation.error} />
          )}
          {touched && amountValidation.isValid && borrowLimitValidation.warning && (
            <FormWarning message={borrowLimitValidation.warning} />
          )}
        </div>

        {/* Health Factor Preview */}
        {touched && amountBigInt > 0n && healthFactorAfterBorrow !== null && (
          <div className="mb-24 p-16 border-2 rounded-lg bg-card/50 animate-in slide-in-from-top-1"
            style={{
              borderColor: healthFactorAfterBorrow >= 1.5 ? 'hsl(var(--success) / 0.3)' :
                          healthFactorAfterBorrow >= 1.0 ? 'hsl(var(--warning) / 0.3)' :
                          'hsl(var(--destructive) / 0.3)',
              backgroundColor: healthFactorAfterBorrow >= 1.5 ? 'hsl(var(--success) / 0.05)' :
                               healthFactorAfterBorrow >= 1.0 ? 'hsl(var(--warning) / 0.05)' :
                               'hsl(var(--destructive) / 0.05)'
            }}
          >
            <div className="flex items-center justify-between mb-12">
              <span className="text-sm font-medium">Health Factor</span>
            </div>

            <div className="grid grid-cols-2 gap-16 mb-12">
              <div>
                <div className="text-xs text-muted-foreground mb-4">Current</div>
                <div className="text-2xl font-bold font-mono text-foreground flex items-center gap-2">
                  {currentHealthFactor !== null ? currentHealthFactor.toFixed(2) : "∞"}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-4">After Borrow</div>
                <div className={`text-2xl font-bold font-mono flex items-center gap-2 ${
                  healthFactorAfterBorrow >= 1.5 ? "text-success" :
                  healthFactorAfterBorrow >= 1.0 ? "text-warning" :
                  "text-destructive"
                }`}>
                  {healthFactorAfterBorrow === Infinity ? "∞" : healthFactorAfterBorrow.toFixed(2)}
                  {currentHealthFactor && healthFactorAfterBorrow !== Infinity && (
                    healthFactorAfterBorrow < currentHealthFactor ?
                    <TrendingDown className="h-5 w-5" /> :
                    <TrendingUp className="h-5 w-5" />
                  )}
                </div>
              </div>
            </div>

            {/* Health Factor Status */}
            {healthFactorValidation.warning && (
              <FormWarning message={healthFactorValidation.warning} className="mb-0" />
            )}
            {healthFactorValidation.error && (
              <FormError message={healthFactorValidation.error} className="mb-0" />
            )}
          </div>
        )}

        {/* Pre-transaction validation warnings */}
        {!canBorrowCheck.canBorrow && touched && amountBigInt > 0n && (
          <FormWarning message={canBorrowCheck.reason!} className="mb-16" />
        )}

        {/* Action Button */}
        {!isConnected ? (
          <div className="text-center text-sm text-muted-foreground py-12 bg-muted/5 rounded-lg">
            Connect your wallet to borrow
          </div>
        ) : (
          <Button
            onClick={handleBorrow}
            disabled={!canSubmit}
            className="w-full"
            variant="arbitrum"
          >
            {isPending || isConfirming ? (
              <>
                <Loader2 className="animate-spin" />
                <span>Borrowing...</span>
              </>
            ) : isSuccess ? (
              <>
                <Check />
                <span>Success!</span>
              </>
            ) : (
              <span>Borrow USDC</span>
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
              Borrowed successfully!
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
            <p className="text-sm text-destructive font-medium mb-8">
              {(error as any).title || "Transaction Failed"}
            </p>
            <p className="text-xs text-destructive/80 mb-8">
              {error.message}
            </p>
            {(error as any).action && (
              <p className="text-xs text-muted-foreground">
                💡 {(error as any).action}
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
