/**
 * useFaucet Hook
 * Hook for claiming tokens from mock token faucets
 */

import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { useAccount } from "wagmi";
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { arbitrumSepolia } from "wagmi/chains";
import { FAUCET_ABI, ERC20_ABI } from "@/lib/contracts";

/**
 * useFaucetClaim
 * Claim tokens by calling mint() on mock token contract
 */
export function useFaucetClaim() {
  const { address, isConnected } = useAccount();
  const { writeContractAsync, data: hash, error, isPending } = useWriteContract();
  const queryClient = useQueryClient();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const claim = async (tokenAddress: `0x${string}`, amount: bigint) => {
    if (!isConnected || !address) {
      console.error("[Faucet Error] Wallet not connected");
      throw new Error("Wallet not connected");
    }

    if (!tokenAddress) {
      console.error("[Faucet Error] Token address is required");
      throw new Error("Token address is required");
    }

    console.log("[Faucet] Starting claim...", {
      address,
      tokenAddress,
      amount: amount.toString(),
    });

    try {
      const txHash = await writeContractAsync({
        address: tokenAddress,
        abi: FAUCET_ABI,
        functionName: "mint",
        args: [address, amount],
        chainId: arbitrumSepolia.id,
        gas: 200_000n,
      });
      console.log("[Faucet] TX submitted:", txHash);
      return txHash;
    } catch (err) {
      console.error("[Faucet] Error:", err);
      throw err;
    }
  };

  // Log error when claim fails
  useEffect(() => {
    if (error) {
      console.error("[Faucet Error] Failed to claim tokens:", {
        error: error.message,
        errorName: error.name,
        fullError: error,
      });
    }
  }, [error]);

  // Invalidate balance queries on success
  useEffect(() => {
    if (isSuccess && hash) {
      console.log("[Faucet Success] Tokens claimed successfully", { hash });
      queryClient.invalidateQueries({
        queryKey: ["readContract"],
      });
    }
  }, [isSuccess, hash, queryClient]);

  return {
    claim,
    hash,
    error,
    isPending,
    isConfirming,
    isSuccess,
  };
}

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
      refetchInterval: 10000,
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
