/**
 * useProtocolMetrics Hook
 * Fetches protocol-level metrics from Ponder GraphQL API
 */

import { useQuery } from "@tanstack/react-query";
import {
  graphqlClient,
  GET_PROTOCOL_METRICS,
  GET_LATEST_PROTOCOL_METRICS,
} from "@/lib/graphql";
import { DEFAULTS } from "@/lib/constants";

export interface ProtocolMetrics {
  id: string;
  lendingPool: string;
  timestamp: bigint;
  blockNumber: bigint;
  totalSupplyAssets: bigint;
  totalSupplyShares: bigint;
  totalBorrowAssets: bigint;
  totalBorrowShares: bigint;
  totalReserves: bigint;
  utilizationRate: string;
  tvl: bigint;
  borrowAPY: string;
  supplyAPY: string;
}

export function useProtocolMetrics(limit = 100) {
  return useQuery({
    queryKey: ["protocolMetrics", limit],
    queryFn: async (): Promise<ProtocolMetrics[]> => {
      try {
        const data = await graphqlClient.request<{
          protocolMetricss: { items: any[] };
        }>(GET_PROTOCOL_METRICS, {
          limit,
        });

        return data.protocolMetricss.items.map((item) => ({
          ...item,
          timestamp: BigInt(item.timestamp),
          blockNumber: BigInt(item.blockNumber),
          totalSupplyAssets: BigInt(item.totalSupplyAssets),
          totalSupplyShares: BigInt(item.totalSupplyShares),
          totalBorrowAssets: BigInt(item.totalBorrowAssets),
          totalBorrowShares: BigInt(item.totalBorrowShares),
          totalReserves: BigInt(item.totalReserves),
          tvl: BigInt(item.tvl),
        }));
      } catch (error) {
        console.error("Error fetching protocol metrics:", error);
        return [];
      }
    },
    refetchInterval: DEFAULTS.REFETCH_INTERVAL,
  });
}

export function useLatestProtocolMetrics() {
  return useQuery({
    queryKey: ["latestProtocolMetrics"],
    queryFn: async (): Promise<ProtocolMetrics | null> => {
      try {
        const data = await graphqlClient.request<{
          protocolMetricss: { items: any[] };
        }>(GET_LATEST_PROTOCOL_METRICS);

        if (data.protocolMetricss.items.length === 0) return null;

        const item = data.protocolMetricss.items[0];
        return {
          ...item,
          timestamp: BigInt(item.timestamp || 0),
          blockNumber: BigInt(item.blockNumber || 0),
          totalSupplyAssets: BigInt(item.totalSupplyAssets),
          totalSupplyShares: BigInt(item.totalSupplyShares),
          totalBorrowAssets: BigInt(item.totalBorrowAssets),
          totalBorrowShares: BigInt(item.totalBorrowShares),
          totalReserves: BigInt(item.totalReserves),
          tvl: BigInt(item.tvl),
        };
      } catch (error) {
        console.error("Error fetching latest protocol metrics:", error);
        return null;
      }
    },
    refetchInterval: DEFAULTS.REFETCH_INTERVAL,
  });
}
