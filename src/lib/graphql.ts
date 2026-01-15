/**
 * GraphQL Client Configuration
 * For querying indexed data from Ponder
 */

import { GraphQLClient } from "graphql-request";

const GRAPHQL_ENDPOINT =
  process.env.NEXT_PUBLIC_PONDER_GRAPHQL_URL || "http://localhost:42069";

export const graphqlClient = new GraphQLClient(GRAPHQL_ENDPOINT);

// GraphQL Queries
export const GET_USER_POSITION = `
  query GetUserPosition($userId: String!) {
    userPosition(id: $userId) {
      id
      user
      lendingPool
      collateralWETH
      supplyShares
      supplyAssets
      borrowShares
      borrowAssets
      healthFactor
      isHealthy
      lastUpdated
      lastInterestAccrual
    }
  }
`;

export const GET_PROTOCOL_METRICS = `
  query GetProtocolMetrics($limit: Int!) {
    protocolMetricss(
      orderBy: "timestamp"
      orderDirection: "desc"
      limit: $limit
    ) {
      items {
        id
        lendingPool
        timestamp
        blockNumber
        totalSupplyAssets
        totalSupplyShares
        totalBorrowAssets
        totalBorrowShares
        totalReserves
        utilizationRate
        tvl
        borrowAPY
        supplyAPY
      }
    }
  }
`;

export const GET_USER_TRANSACTIONS = `
  query GetUserTransactions($user: String!, $limit: Int!) {
    transactions(
      where: { user: $user }
      orderBy: "timestamp"
      orderDirection: "desc"
      limit: $limit
    ) {
      items {
        id
        hash
        blockNumber
        timestamp
        user
        lendingPool
        type
        amount
        token
        metadata
      }
    }
  }
`;

export const GET_INTEREST_RATE_HISTORY = `
  query GetInterestRateHistory($limit: Int!) {
    interestRateSnapshots(
      orderBy: "timestamp"
      orderDirection: "desc"
      limit: $limit
    ) {
      items {
        id
        lendingPool
        timestamp
        blockNumber
        utilizationRate
        borrowAPY
        supplyAPY
        baseRate
        optimalUtilization
        rateAtOptimal
      }
    }
  }
`;

export const GET_LIQUIDATIONS = `
  query GetLiquidations($limit: Int!) {
    liquidations(
      orderBy: "timestamp"
      orderDirection: "desc"
      limit: $limit
    ) {
      items {
        id
        hash
        blockNumber
        timestamp
        borrower
        liquidator
        lendingPool
        debtRepaid
        collateralSeized
        collateralToProtocol
        borrowToken
        collateralToken
      }
    }
  }
`;

export const GET_LATEST_PROTOCOL_METRICS = `
  query GetLatestProtocolMetrics {
    protocolMetricss(
      orderBy: "timestamp"
      orderDirection: "desc"
      limit: 1
    ) {
      items {
        id
        lendingPool
        timestamp
        blockNumber
        totalSupplyAssets
        totalSupplyShares
        totalBorrowAssets
        totalBorrowShares
        totalReserves
        utilizationRate
        borrowAPY
        supplyAPY
        tvl
      }
    }
  }
`;
