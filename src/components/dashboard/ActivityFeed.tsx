"use client";

import { useTransactions } from "@/hooks/useTransactions";
import { useAccount } from "wagmi";
import GlassSurface from "../reactbits/GlassSurface";
import { formatUnits } from "viem";

function formatTimeAgo(timestamp: bigint): string {
  const now = Math.floor(Date.now() / 1000);
  const diff = now - Number(timestamp);

  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function getEventIcon(txType: string): string {
  switch (txType) {
    case "supply_liquidity":
    case "SupplyLiquidity":
      return "+";
    case "withdraw_liquidity":
    case "WithdrawLiquidity":
      return "-";
    case "supply_collateral":
    case "SupplyCollateral":
      return "C+";
    case "withdraw_collateral":
    case "WithdrawCollateral":
      return "C-";
    case "borrow":
    case "Borrow":
      return "B";
    case "repay":
    case "Repay":
      return "R";
    default:
      return "?";
  }
}

function getEventColor(txType: string): string {
  switch (txType) {
    case "supply_liquidity":
    case "SupplyLiquidity":
    case "supply_collateral":
    case "SupplyCollateral":
    case "repay":
    case "Repay":
      return "bg-primary/20 text-primary";
    case "withdraw_liquidity":
    case "WithdrawLiquidity":
    case "withdraw_collateral":
    case "WithdrawCollateral":
    case "borrow":
    case "Borrow":
      return "bg-foreground/10 text-foreground";
    default:
      return "bg-muted/20 text-muted-foreground";
  }
}

export function ActivityFeed() {
  const { isConnected } = useAccount();
  const { data: transactions, isLoading } = useTransactions(5);

  if (!isConnected) {
    return (
      <GlassSurface className="cursor-target p-6" intensity="medium">
        <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
        <div className="text-center py-6">
          <p className="text-sm text-muted-foreground">
            Connect wallet to view activity
          </p>
        </div>
      </GlassSurface>
    );
  }

  if (isLoading) {
    return (
      <GlassSurface className="cursor-target p-6" intensity="medium">
        <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-muted/20 animate-pulse" />
              <div className="flex-1 space-y-1">
                <div className="h-4 w-24 bg-muted/20 rounded animate-pulse" />
                <div className="h-3 w-16 bg-muted/20 rounded animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </GlassSurface>
    );
  }

  return (
    <GlassSurface className="cursor-target p-6" intensity="medium">
      <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>

      {!transactions || transactions.length === 0 ? (
        <div className="text-center py-6">
          <p className="text-sm text-muted-foreground">No recent activity</p>
        </div>
      ) : (
        <div className="space-y-3">
          {transactions.map((tx) => (
            <div
              key={tx.id}
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-background/50 transition-colors"
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${getEventColor(
                  tx.type
                )}`}
              >
                {getEventIcon(tx.type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {tx.type.replace(/_/g, " ").replace(/([A-Z])/g, " $1").trim()}
                </p>
                <p className="text-xs text-muted-foreground">
                  {tx.amount !== 0n && (
                    <>
                      {parseFloat(formatUnits(tx.amount, 6)).toFixed(2)} USDC
                      {" • "}
                    </>
                  )}
                  {formatTimeAgo(tx.timestamp)}
                </p>
              </div>
              <a
                href={`https://sepolia.arbiscan.io/tx/${tx.hash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-primary hover:underline"
              >
                View
              </a>
            </div>
          ))}
        </div>
      )}
    </GlassSurface>
  );
}
