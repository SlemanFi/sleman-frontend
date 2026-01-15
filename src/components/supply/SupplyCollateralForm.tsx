"use client";

/**
 * Supply Collateral Form
 * Form for supplying WETH as collateral with comprehensive validation
 */

import { useState, useMemo, useEffect } from "react";
import { useAccount, useChainId } from "wagmi";
import { parseUnits } from "viem";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/FormError";
import { FormWarning } from "@/components/ui/FormWarning";
import { useSupplyCollateral } from "@/hooks/useLendingPool";
import { useTokenBalance, useTokenApprove, useNeedsApproval } from "@/hooks/useTokenOperations";
import { TOKENS } from "@/lib/contracts";
import { formatTokenAmount } from "@/lib/format";
import { TOKEN_DECIMALS } from "@/lib/constants";
import { validateAmount } from "@/lib/validation/inputValidation";
import { validateBalance } from "@/lib/validation/transactionValidation";
import { validateNetwork, validateWalletConnection } from "@/lib/validation/networkValidation";
import { Check, Loader2 } from "lucide-react";

export function SupplyCollateralForm() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const [amount, setAmount] = useState("");
  const [touched, setTouched] = useState(false);

  // WETH is the only collateral token
  const tokenAddress = TOKENS.WETH;
  const decimals = TOKEN_DECIMALS.WETH;

  // Hooks
  const { data: balance } = useTokenBalance(tokenAddress);
  const { supplyCollateral, isPending, isConfirming, isSuccess, hash, error } = useSupplyCollateral();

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

  const hasError = !walletValidation.isValid || !networkValidation.isValid ||
                   (touched && !amountValidation.isValid) ||
                   (touched && !balanceValidation.isValid);

  const canSubmit = isConnected &&
                    amountBigInt > 0n &&
                    balance &&
                    amountBigInt <= (balance as bigint) &&
                    !isPending &&
                    !isConfirming &&
                    !hasError;

  const handleMaxClick = () => {
    if (balance) {
      const formatted = formatTokenAmount(balance as bigint, "WETH", false);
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
      await supplyCollateral(amountBigInt, tokenAddress);
      setAmount(""); // Clear on success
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
        <CardTitle>Supply Collateral</CardTitle>
        <CardDescription>
          Deposit WETH as collateral to borrow against
        </CardDescription>
      </CardHeader>

      <CardContent>
        {/* Network Validation Error */}
        {!networkValidation.isValid && (
          <FormError message={networkValidation.error!} className="mb-16" />
        )}

        {/* Token Display */}
        <div className="mb-24">
          <label className="text-sm font-medium mb-8 block">Collateral Token</label>
          <div className="py-12 px-16 border-2 rounded-lg font-medium border-primary bg-primary/10 text-primary text-center">
            WETH
          </div>
        </div>

        {/* Amount Input */}
        <div className="mb-24">
          <div className="flex items-center justify-between mb-8">
            <label className="text-sm font-medium">Amount</label>
            {balance && (
              <span className="text-xs text-muted-foreground">
                Balance: {formatTokenAmount(balance as bigint, "WETH", true)}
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
                touched && !amountValidation.isValid ? 'border-destructive' : ''
              } ${
                touched && !balanceValidation.isValid ? 'border-destructive' : ''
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
          {touched && amountValidation.warning && (
            <FormWarning message={amountValidation.warning} />
          )}
          {touched && amountValidation.isValid && balanceValidation.error && (
            <FormError message={balanceValidation.error} />
          )}
          {touched && amountValidation.isValid && balanceValidation.warning && (
            <FormWarning message={balanceValidation.warning} />
          )}
        </div>

        {/* Action Buttons */}
        {!isConnected ? (
          <div className="text-center text-sm text-muted-foreground py-12 bg-muted/5 rounded-lg">
            Connect your wallet to supply collateral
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
              <span>Approve WETH</span>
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
              <span>Supply WETH</span>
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
              Collateral supplied successfully!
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
