/**
 * useLiquidations Hook
 * Fetches liquidation events from Ponder GraphQL API
 */

import { useQuery } from "@tanstack/react-query";
import { graphqlClient, GET_LIQUIDATIONS } from "@/lib/graphql";
import { DEFAULTS } from "@/lib/constants";

export interface Liquidation {
  id: string;
  hash: string;
  blockNumber: bigint;
  timestamp: bigint;
  borrower: string;
  liquidator: string | null;
  lendingPool: string;
  debtRepaid: bigint;
  collateralSeized: bigint;
  collateralToProtocol: bigint;
  borrowToken: string;
  collateralToken: string;
}

export function useLiquidations(limit = 20) {
  return useQuery({
    queryKey: ["liquidations", limit],
    queryFn: async (): Promise<Liquidation[]> => {
      try {
        const data = await graphqlClient.request<{
          liquidations: { items: any[] };
        }>(GET_LIQUIDATIONS, { limit });

        return data.liquidations.items.map((item) => ({
          ...item,
          blockNumber: BigInt(item.blockNumber),
          timestamp: BigInt(item.timestamp),
          debtRepaid: BigInt(item.debtRepaid),
          collateralSeized: BigInt(item.collateralSeized),
          collateralToProtocol: BigInt(item.collateralToProtocol),
        }));
      } catch (error) {
        console.error("Error fetching liquidations:", error);
        return [];
      }
    },
    refetchInterval: DEFAULTS.REFETCH_INTERVAL,
  });
}
