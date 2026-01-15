"use client";

/**
 * Supply Liquidity Form
 * Form for supplying USDC liquidity to earn yield with comprehensive validation
 */

import { useState, useMemo, useEffect } from "react";
import { useAccount, useChainId } from "wagmi";
import { parseUnits } from "viem";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/FormError";
import { FormWarning } from "@/components/ui/FormWarning";
import { useSupplyLiquidity } from "@/hooks/useLendingPool";
import { useTokenBalance, useTokenApprove, useNeedsApproval } from "@/hooks/useTokenOperations";
import { useProtocolMetrics } from "@/hooks/useProtocolMetrics";
import { TOKENS } from "@/lib/contracts";
import { formatTokenAmount, formatAPY } from "@/lib/format";
import { TOKEN_DECIMALS } from "@/lib/constants";
import { validateAmount } from "@/lib/validation/inputValidation";
import { validateBalance } from "@/lib/validation/transactionValidation";
import { validateNetwork, validateWalletConnection } from "@/lib/validation/networkValidation";
import { Check, Loader2, TrendingUp } from "lucide-react";

export function SupplyLiquidityForm() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const [amount, setAmount] = useState("");
  const [touched, setTouched] = useState(false);

  const tokenAddress = TOKENS.USDC;
  const decimals = TOKEN_DECIMALS.USDC;

  // Hooks
  const { data: balance } = useTokenBalance(tokenAddress);
  const { data: metrics } = useProtocolMetrics();
  const { supplyLiquidity, isPending, isConfirming, isSuccess, hash, error } = useSupplyLiquidity();

  // Parse amount to bigint
  const amountBigInt = useMemo(() => {
    if (!amount || amount === "") return 0n;
    try {
      return parseUnits(amount, decimals);
    } catch {
      return 0n;
    }
  }, [amount, decimals]);

  // Check if approval is needed
  const needsApproval = useNeedsApproval(tokenAddress, amountBigInt);
  const { approve, isPending: isApproving, isConfirming: isApprovingConfirming, isSuccess: isApproved } = useTokenApprove(tokenAddress);

  // Validation
  const walletValidation = validateWalletConnection(address);
  const networkValidation = validateNetwork(chainId);
  const amountValidation = validateAmount(amount, decimals);
  const balanceValidation = amountBigInt > 0n ? validateBalance(amountBigInt, balance || 0n) : { isValid: true };

  const hasError = !walletValidation.isValid ||
                   !networkValidation.isValid ||
                   (touched && !amountValidation.isValid) ||
                   (touched && !balanceValidation.isValid);

  const canSubmit = isConnected &&
                    amountBigInt > 0n &&
                    balance &&
                    amountBigInt <= (balance as bigint) &&
                    !isPending &&
                    !isConfirming &&
                    !hasError;

  // Get current APY
  const currentAPY = metrics?.[0]?.supplyAPY || "0";

  const handleMaxClick = () => {
    if (balance) {
      const formatted = formatTokenAmount(balance as bigint, "USDC", false);
      setAmount(formatted);
      setTouched(true);
    }
  };

  const handleApprove = async () => {
    if (!canSubmit) return;
    try {
      await approve(amountBigInt);
    } catch (err) {
      console.error("Approval error:", err);
    }
  };

  const handleSupply = async () => {
    if (!canSubmit) return;
    try {
      await supplyLiquidity(amountBigInt);
      setAmount("");
      setTouched(false);
    } catch (err) {
      console.error("Supply error:", err);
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
        <CardTitle>Supply Liquidity</CardTitle>
        <CardDescription>
          Earn yield by supplying USDC liquidity for borrowers
        </CardDescription>
      </CardHeader>

      <CardContent>
        {/* Network Validation Error */}
        {!networkValidation.isValid && (
          <FormError message={networkValidation.error!} className="mb-16" />
        )}

        {/* APY Display */}
        <div className="mb-24 p-16 border border-border bg-card/50 rounded-lg">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              Current Supply APY
            </span>
            <span className="text-2xl font-bold font-mono text-foreground">
              {formatAPY(currentAPY)}
            </span>
          </div>
        </div>

        {/* Amount Input */}
        <div className="mb-24">
          <div className="flex items-center justify-between mb-8">
            <label className="text-sm font-medium">Amount (USDC)</label>
            {balance && (
              <span className="text-xs text-muted-foreground">
                Balance: {formatTokenAmount(balance as bigint, "USDC", true)}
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
                touched && (!amountValidation.isValid || !balanceValidation.isValid) ? 'border-destructive' : ''
              }`}
              disabled={!isConnected || isPending || isConfirming}
            />
            <button
              onClick={handleMaxClick}
              className="absolute right-12 top-1/2 -translate-y-1/2 text-xs font-semibold text-primary hover:text-primary-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={!balance || isPending || isConfirming}
            >
              MAX
            </button>
          </div>

          {/* Validation Messages */}
          {touched && amountValidation.error && (
            <FormError message={amountValidation.error} />
          )}
          {touched && amountValidation.isValid && balanceValidation.error && (
            <FormError message={balanceValidation.error} />
          )}
          {touched && amountValidation.isValid && balanceValidation.warning && (
            <FormWarning message={balanceValidation.warning} />
          )}
        </div>

        {/* Expected Earnings (Optional) */}
        {amountBigInt > 0n && amountValidation.isValid && (
          <div className="mb-24 p-16 border-2 border-primary/20 bg-primary/5 rounded-lg animate-in slide-in-from-top-1">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Estimated earnings (1 year)</span>
              <span className="font-mono text-lg font-semibold text-primary">
                {(() => {
                  const apy = parseFloat(currentAPY);
                  const amountNum = parseFloat(amount);
                  const earnings = (amountNum * apy) / 100;
                  return `~${earnings.toFixed(2)} USDC`;
                })()}
              </span>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        {!isConnected ? (
          <div className="text-center text-sm text-muted-foreground py-12 bg-muted/5 rounded-lg">
            Connect your wallet to supply liquidity
          </div>
        ) : needsApproval && !isApproved ? (
          <Button
            onClick={handleApprove}
            disabled={!canSubmit || isApproving || isApprovingConfirming}
            className="w-full"
            variant="arbitrum"
          >
            {isApproving || isApprovingConfirming ? (
              <>
                <Loader2 className="animate-spin" />
                <span>Approving...</span>
              </>
            ) : (
              <span>Approve USDC</span>
            )}
          </Button>
        ) : (
          <Button
            onClick={handleSupply}
            disabled={!canSubmit}
            className="w-full"
            variant="arbitrum"
          >
            {isPending || isConfirming ? (
              <>
                <Loader2 className="animate-spin" />
                <span>Supplying...</span>
              </>
            ) : isSuccess ? (
              <>
                <Check />
                <span>Success!</span>
              </>
            ) : (
              <span>Supply USDC</span>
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
              Liquidity supplied successfully!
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
              {error.message || "Transaction failed"}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
