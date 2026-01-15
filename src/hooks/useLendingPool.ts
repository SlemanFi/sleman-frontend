/**
 * useLendingPool Hooks
 * Contract interaction hooks for the Lending Pool
 */

import { useWriteContract, useWaitForTransactionReceipt, useAccount, usePublicClient } from "wagmi";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { arbitrumSepolia } from "wagmi/chains";
import { CONTRACTS, LendingPoolABI } from "@/lib/contracts";
import { decodeBorrowError } from "@/lib/contractErrors";

/**
 * useSupplyCollateral
 * Hook to supply collateral (WETH)
 */
export function useSupplyCollateral() {
  const { address, isConnected } = useAccount();
  const { writeContractAsync, data: hash, error, isPending } = useWriteContract();
  const queryClient = useQueryClient();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const supplyCollateral = async (amount: bigint, token: `0x${string}`) => {
    if (!isConnected || !address) {
      throw new Error("Wallet not connected");
    }
    if (amount === 0n) {
      throw new Error("Amount must be greater than 0");
    }

    console.log("[SupplyCollateral] Address:", address, "Amount:", amount.toString(), "Token:", token);

    try {
      const txHash = await writeContractAsync({
        address: CONTRACTS.LENDING_POOL,
        abi: LendingPoolABI,
        functionName: "supplyCollateral",
        args: [amount, token],
        chainId: arbitrumSepolia.id,
        gas: 500_000n,
      });
      console.log("[SupplyCollateral] TX:", txHash);
    } catch (err) {
      console.error("[SupplyCollateral] Error:", err);
      throw err;
    }
  };

  // Invalidate queries on success
  useEffect(() => {
    if (isSuccess) {
      queryClient.invalidateQueries({ queryKey: ["userPosition"] });
      queryClient.invalidateQueries({ queryKey: ["protocolMetrics"] });
    }
  }, [isSuccess, queryClient]);

  return {
    supplyCollateral,
    hash,
    error,
    isPending,
    isConfirming,
    isSuccess,
  };
}

/**
 * useWithdrawCollateral
 * Hook to withdraw collateral
 */
export function useWithdrawCollateral() {
  const { address, isConnected } = useAccount();
  const { writeContractAsync, data: hash, error, isPending } = useWriteContract();
  const queryClient = useQueryClient();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const withdrawCollateral = async (amount: bigint, token: `0x${string}`) => {
    if (!isConnected || !address) {
      throw new Error("Wallet not connected");
    }
    if (amount === 0n) {
      throw new Error("Amount must be greater than 0");
    }

    console.log("[WithdrawCollateral] Address:", address, "Amount:", amount.toString(), "Token:", token);

    try {
      const txHash = await writeContractAsync({
        address: CONTRACTS.LENDING_POOL,
        abi: LendingPoolABI,
        functionName: "withdrawCollateral",
        args: [amount, token],
        chainId: arbitrumSepolia.id,
        gas: 500_000n,
      });
      console.log("[WithdrawCollateral] TX:", txHash);
    } catch (err) {
      console.error("[WithdrawCollateral] Error:", err);
      throw err;
    }
  };

  useEffect(() => {
    if (isSuccess) {
      queryClient.invalidateQueries({ queryKey: ["userPosition"] });
      queryClient.invalidateQueries({ queryKey: ["protocolMetrics"] });
    }
  }, [isSuccess, queryClient]);

  return {
    withdrawCollateral,
    hash,
    error,
    isPending,
    isConfirming,
    isSuccess,
  };
}

/**
 * useSupplyLiquidity
 * Hook to supply liquidity (USDC)
 */
export function useSupplyLiquidity() {
  const { address, isConnected } = useAccount();
  const { writeContractAsync, data: hash, error, isPending } = useWriteContract();
  const queryClient = useQueryClient();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const supplyLiquidity = async (amount: bigint) => {
    if (!isConnected || !address) {
      throw new Error("Wallet not connected");
    }
    if (amount === 0n) {
      throw new Error("Amount must be greater than 0");
    }

    console.log("[SupplyLiquidity] Address:", address, "Amount:", amount.toString());

    try {
      const txHash = await writeContractAsync({
        address: CONTRACTS.LENDING_POOL,
        abi: LendingPoolABI,
        functionName: "supplyLiquidity",
        args: [amount],
        chainId: arbitrumSepolia.id,
        gas: 500_000n,
      });
      console.log("[SupplyLiquidity] TX:", txHash);
    } catch (err) {
      console.error("[SupplyLiquidity] Error:", err);
      throw err;
    }
  };

  useEffect(() => {
    if (isSuccess) {
      queryClient.invalidateQueries({ queryKey: ["userPosition"] });
      queryClient.invalidateQueries({ queryKey: ["protocolMetrics"] });
    }
  }, [isSuccess, queryClient]);

  return {
    supplyLiquidity,
    hash,
    error,
    isPending,
    isConfirming,
    isSuccess,
  };
}

/**
 * useWithdrawLiquidity
 * Hook to withdraw liquidity
 */
export function useWithdrawLiquidity() {
  const { address, isConnected } = useAccount();
  const { writeContractAsync, data: hash, error, isPending } = useWriteContract();
  const queryClient = useQueryClient();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const withdrawLiquidity = async (shares: bigint) => {
    if (!isConnected || !address) {
      throw new Error("Wallet not connected");
    }
    if (shares === 0n) {
      throw new Error("Shares must be greater than 0");
    }

    console.log("[WithdrawLiquidity] Address:", address, "Shares:", shares.toString());

    try {
      const txHash = await writeContractAsync({
        address: CONTRACTS.LENDING_POOL,
        abi: LendingPoolABI,
        functionName: "withdrawLiquidity",
        args: [shares],
        chainId: arbitrumSepolia.id,
        gas: 500_000n,
      });
      console.log("[WithdrawLiquidity] TX:", txHash);
    } catch (err) {
      console.error("[WithdrawLiquidity] Error:", err);
      throw err;
    }
  };

  useEffect(() => {
    if (isSuccess) {
      queryClient.invalidateQueries({ queryKey: ["userPosition"] });
      queryClient.invalidateQueries({ queryKey: ["protocolMetrics"] });
    }
  }, [isSuccess, queryClient]);

  return {
    withdrawLiquidity,
    hash,
    error,
    isPending,
    isConfirming,
    isSuccess,
  };
}

/**
 * useBorrow
 * Hook to borrow assets
 */
export function useBorrow() {
  const { address, isConnected } = useAccount();
  const { writeContractAsync, data: hash, error, isPending } = useWriteContract();
  const queryClient = useQueryClient();
  const publicClient = usePublicClient();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const borrow = async (amount: bigint) => {
    if (!isConnected || !address) {
      throw new Error("Wallet not connected");
    }
    if (amount === 0n) {
      throw new Error("Amount must be greater than 0");
    }

    console.log("[Borrow] Address:", address, "Amount:", amount.toString());

    // DEBUG: Try to simulate the call first to get the actual revert reason
    try {
      console.log("[Borrow] Simulating transaction to get actual error...");
      await publicClient!.simulateContract({
        address: CONTRACTS.LENDING_POOL,
        abi: LendingPoolABI,
        functionName: "borrow",
        args: [amount],
        account: address,
        gas: 500_000n,
      });
      console.log("[Borrow] Simulation passed, proceeding with transaction...");
    } catch (simError) {
      console.error("[Borrow] Simulation FAILED - this shows the ACTUAL error:");
      console.error("[Borrow] Simulation Error Details:", simError);

      // Extract more error details
      const errorAny = simError as any;
      if (errorAny.data) {
        console.error("[Borrow] Error data:", errorAny.data);
      }
      if (errorAny.reason) {
        console.error("[Borrow] Error reason:", errorAny.reason);
      }
      if (errorAny.message) {
        console.error("[Borrow] Error message:", errorAny.message);
      }

      // Try to decode custom error
      if (errorAny.data && typeof errorAny.data === 'object') {
        const dataStr = JSON.stringify(errorAny.data);
        console.error("[Borrow] Parsed error data:", dataStr);
      }
    }

    try {
      const txHash = await writeContractAsync({
        address: CONTRACTS.LENDING_POOL,
        abi: LendingPoolABI,
        functionName: "borrow",
        args: [amount],
        chainId: arbitrumSepolia.id,
        gas: 500_000n,
        value: 0n,
      });
      console.log("[Borrow] TX:", txHash);
    } catch (err) {
      console.error("[Borrow] Transaction Error:", err);

      // Decode the error to get user-friendly message
      const decodedError = decodeBorrowError(err);
      const enhancedError = new Error(decodedError.message) as Error & { title?: string; action?: string; originalError?: unknown };
      enhancedError.title = decodedError.title;
      enhancedError.action = decodedError.action;
      enhancedError.originalError = err;

      throw enhancedError;
    }
  };

  useEffect(() => {
    if (isSuccess) {
      queryClient.invalidateQueries({ queryKey: ["userPosition"] });
      queryClient.invalidateQueries({ queryKey: ["protocolMetrics"] });
    }
  }, [isSuccess, queryClient]);

  return {
    borrow,
    hash,
    error,
    isPending,
    isConfirming,
    isSuccess,
  };
}

/**
 * useRepay
 * Hook to repay borrowed assets
 */
export function useRepay() {
  const { address, isConnected } = useAccount();
  const { writeContractAsync, data: hash, error, isPending } = useWriteContract();
  const queryClient = useQueryClient();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const repay = async (shares: bigint) => {
    if (!isConnected || !address) {
      throw new Error("Wallet not connected");
    }
    if (shares === 0n) {
      throw new Error("Shares must be greater than 0");
    }

    console.log("[Repay] Address:", address, "Shares:", shares.toString());

    try {
      const txHash = await writeContractAsync({
        address: CONTRACTS.LENDING_POOL,
        abi: LendingPoolABI,
        functionName: "repay",
        args: [shares],
        chainId: arbitrumSepolia.id,
        gas: 500_000n,
      });
      console.log("[Repay] TX:", txHash);
    } catch (err) {
      console.error("[Repay] Error:", err);
      throw err;
    }
  };

  useEffect(() => {
    if (isSuccess) {
      queryClient.invalidateQueries({ queryKey: ["userPosition"] });
      queryClient.invalidateQueries({ queryKey: ["protocolMetrics"] });
    }
  }, [isSuccess, queryClient]);

  return {
    repay,
    hash,
    error,
    isPending,
    isConfirming,
    isSuccess,
  };
}

/**
 * useRepayWithCollateral
 * Hook to repay debt using collateral via DEX swap
 */
export function useRepayWithCollateral() {
  const { address, isConnected } = useAccount();
  const { writeContractAsync, data: hash, error, isPending } = useWriteContract();
  const queryClient = useQueryClient();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const repayWithCollateral = async (
    collateralAmount: bigint,
    collateralToken: `0x${string}`,
    stable: boolean,
    minAmountOut: bigint
  ) => {
    if (!isConnected || !address) {
      throw new Error("Wallet not connected");
    }
    if (collateralAmount === 0n) {
      throw new Error("Amount must be greater than 0");
    }

    console.log("[RepayWithCollateral] Address:", address, "CollateralAmount:", collateralAmount.toString(), "CollateralToken:", collateralToken, "Stable:", stable, "MinAmountOut:", minAmountOut.toString());

    try {
      const txHash = await writeContractAsync({
        address: CONTRACTS.LENDING_POOL,
        abi: LendingPoolABI,
        functionName: "repayWithCollateral",
        args: [collateralAmount, collateralToken, stable, minAmountOut],
        chainId: arbitrumSepolia.id,
        gas: 800_000n,
      });
      console.log("[RepayWithCollateral] TX:", txHash);
    } catch (err) {
      console.error("[RepayWithCollateral] Error:", err);
      throw err;
    }
  };

  useEffect(() => {
    if (isSuccess) {
      queryClient.invalidateQueries({ queryKey: ["userPosition"] });
      queryClient.invalidateQueries({ queryKey: ["protocolMetrics"] });
    }
  }, [isSuccess, queryClient]);

  return {
    repayWithCollateral,
    hash,
    error,
    isPending,
    isConfirming,
    isSuccess,
  };
}
