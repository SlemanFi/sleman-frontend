/**
 * useTransactions Hook
 * Fetches user transaction history from Ponder GraphQL API
 */

import { useQuery } from "@tanstack/react-query";
import { useAccount } from "wagmi";
import { graphqlClient, GET_USER_TRANSACTIONS } from "@/lib/graphql";
import { DEFAULTS } from "@/lib/constants";

export interface Transaction {
  id: string;
  hash: string;
  blockNumber: bigint;
  timestamp: bigint;
  user: string;
  lendingPool: string;
  type: string;
  amount: bigint;
  token: string | null;
  metadata: string | null;
}

export function useTransactions(limit = 50) {
  const { address } = useAccount();

  return useQuery({
    queryKey: ["transactions", address, limit],
    queryFn: async (): Promise<Transaction[]> => {
      if (!address) return [];

      try {
        const data = await graphqlClient.request<{
          transactions: { items: any[] };
        }>(GET_USER_TRANSACTIONS, {
          user: address.toLowerCase(),
          limit,
        });

        return data.transactions.items.map((item) => ({
          ...item,
          blockNumber: BigInt(item.blockNumber),
          timestamp: BigInt(item.timestamp),
          amount: BigInt(item.amount),
          token: item.token || null,
          metadata: item.metadata || null,
        }));
      } catch (error) {
        console.error("Error fetching transactions:", error);
        return [];
      }
    },
    enabled: !!address,
    refetchInterval: DEFAULTS.REFETCH_INTERVAL,
  });
}

/**
 * Parse transaction metadata
 */
export function parseTransactionMetadata(metadata: string | null): any {
  if (!metadata) return {};

  try {
    return JSON.parse(metadata);
  } catch {
    return {};
  }
}
