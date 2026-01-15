/**
 * useTokenOperations Hooks
 * Hooks for ERC20 token operations (balance, allowance, approve)
 */

import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { useAccount } from "wagmi";
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { arbitrumSepolia } from "wagmi/chains";
import { ERC20_ABI, CONTRACTS } from "@/lib/contracts";

/**
 * useTokenBalance
 * Get ERC20 token balance for connected wallet
 */
export function useTokenBalance(tokenAddress: `0x${string}` | undefined) {
  const { address } = useAccount();

  return useReadContract({
    address: tokenAddress,
    abi: ERC20_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: {
      enabled: !!address && !!tokenAddress,
      refetchInterval: 5000,
    },
  });
}

/**
 * useTokenAllowance
 * Check ERC20 token allowance for Lending Pool
 */
export function useTokenAllowance(tokenAddress: `0x${string}` | undefined) {
  const { address } = useAccount();

  return useReadContract({
    address: tokenAddress,
    abi: ERC20_ABI,
    functionName: "allowance",
    args:
      address && tokenAddress
        ? [address, CONTRACTS.LENDING_POOL]
        : undefined,
    query: {
      enabled: !!address && !!tokenAddress,
      refetchInterval: 5000,
    },
  });
}

/**
 * useTokenApprove
 * Approve ERC20 token spending for Lending Pool
 */
export function useTokenApprove(tokenAddress: `0x${string}` | undefined) {
  const { address, isConnected } = useAccount();
  const { writeContractAsync, data: hash, error, isPending } = useWriteContract();
  const queryClient = useQueryClient();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const approve = async (amount: bigint) => {
    if (!isConnected || !address) {
      console.error("[Approve Error] Wallet not connected");
      throw new Error("Wallet not connected");
    }

    if (!tokenAddress) {
      console.error("[Approve Error] Token address is required");
      throw new Error("Token address is required");
    }

    console.log("[Approve] Starting approval...", {
      address,
      tokenAddress,
      spender: CONTRACTS.LENDING_POOL,
      amount: amount.toString(),
    });

    try {
      const txHash = await writeContractAsync({
        address: tokenAddress,
        abi: ERC20_ABI,
        functionName: "approve",
        args: [CONTRACTS.LENDING_POOL, amount],
        chainId: arbitrumSepolia.id,
        gas: 100_000n,
      });
      console.log("[Approve] TX submitted:", txHash);
    } catch (err) {
      console.error("[Approve] Error:", err);
      throw err;
    }
  };

  // Log error when approval fails
  useEffect(() => {
    if (error) {
      console.error("[Approve Error] Failed to approve token spending:", {
        error: error.message,
        errorName: error.name,
        tokenAddress,
        spender: CONTRACTS.LENDING_POOL,
        fullError: error,
      });
    }
  }, [error, tokenAddress]);

  // Invalidate allowance queries on success
  useEffect(() => {
    if (isSuccess && tokenAddress) {
      console.log("[Approve Success] Token approved successfully", { hash, tokenAddress });
      queryClient.invalidateQueries({
        queryKey: ["readContract", { address: tokenAddress, functionName: "allowance" }],
      });
    }
  }, [isSuccess, tokenAddress, queryClient, hash]);

  return {
    approve,
    hash,
    error,
    isPending,
    isConfirming,
    isSuccess,
  };
}

/**
 * useTokenSymbol
 * Get ERC20 token symbol
 */
export function useTokenSymbol(tokenAddress: `0x${string}` | undefined) {
  return useReadContract({
    address: tokenAddress,
    abi: ERC20_ABI,
    functionName: "symbol",
    query: {
      enabled: !!tokenAddress,
    },
  });
}

/**
 * useTokenDecimals
 * Get ERC20 token decimals
 */
export function useTokenDecimals(tokenAddress: `0x${string}` | undefined) {
  return useReadContract({
    address: tokenAddress,
    abi: ERC20_ABI,
    functionName: "decimals",
    query: {
      enabled: !!tokenAddress,
    },
  });
}

/**
 * useNeedsApproval
 * Check if approval is needed for a given amount
 */
export function useNeedsApproval(
  tokenAddress: `0x${string}` | undefined,
  amount: bigint
) {
  const { data: allowance } = useTokenAllowance(tokenAddress);

  if (!allowance || !amount) return true;

  return (allowance as bigint) < amount;
}
