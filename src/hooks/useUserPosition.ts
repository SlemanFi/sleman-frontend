/**
 * useUserPosition Hook
 * Fetches user position data from Ponder GraphQL API
 */

import { useQuery } from "@tanstack/react-query";
import { useAccount } from "wagmi";
import { graphqlClient, GET_USER_POSITION } from "@/lib/graphql";
import { CONTRACTS } from "@/lib/contracts";
import { DEFAULTS } from "@/lib/constants";

export interface UserPosition {
  id: string;
  user: string;
  lendingPool: string;
  collateralWETH: bigint;
  supplyShares: bigint;
  supplyAssets: bigint;
  borrowShares: bigint;
  borrowAssets: bigint;
  healthFactor: string;
  isHealthy: boolean;
  lastUpdated: bigint;
  lastInterestAccrual: bigint;
}

export function useUserPosition() {
  const { address } = useAccount();

  return useQuery({
    queryKey: ["userPosition", address],
    queryFn: async (): Promise<UserPosition | null> => {
      if (!address) return null;

      const userId = `${address.toLowerCase()}-${CONTRACTS.LENDING_POOL.toLowerCase()}`;

      try {
        const data = await graphqlClient.request<{
          userPosition: any;
        }>(GET_USER_POSITION, {
          userId,
        });

        if (!data.userPosition) return null;

        // Convert string values to BigInt
        return {
          ...data.userPosition,
          collateralWETH: BigInt(data.userPosition.collateralWETH),
          supplyShares: BigInt(data.userPosition.supplyShares),
          supplyAssets: BigInt(data.userPosition.supplyAssets),
          borrowShares: BigInt(data.userPosition.borrowShares),
          borrowAssets: BigInt(data.userPosition.borrowAssets),
          lastUpdated: BigInt(data.userPosition.lastUpdated),
          lastInterestAccrual: BigInt(data.userPosition.lastInterestAccrual),
        };
      } catch (error) {
        console.error("Error fetching user position:", error);
        return null;
      }
    },
    enabled: !!address,
    refetchInterval: DEFAULTS.REFETCH_INTERVAL,
  });
}
