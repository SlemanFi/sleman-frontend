"use client";

/**
 * Transaction History
 * Displays user's recent transaction history from the indexer
 */

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { useTransactions } from "@/hooks/useTransactions";
import { formatTokenAmount, formatTimestamp } from "@/lib/format";
import { TX_TYPES } from "@/lib/constants";

export function TransactionHistory() {
  const { data: transactions, isLoading } = useTransactions(20);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-32">
            <div className="loading-spinner mx-auto" />
            <p className="text-sm text-muted-foreground mt-16">Loading transactions...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!transactions || transactions.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-32 text-muted-foreground">
            <p className="text-sm">No transactions yet</p>
            <p className="text-xs mt-8">Your transaction history will appear here</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Helper to get transaction type label
  const getTypeLabel = (type: string) => {
    const labels: Record<string, { label: string; color: string }> = {
      [TX_TYPES.SUPPLY_COLLATERAL]: { label: "Supply Collateral", color: "text-primary" },
      [TX_TYPES.WITHDRAW_COLLATERAL]: { label: "Withdraw Collateral", color: "text-foreground" },
      [TX_TYPES.SUPPLY_LIQUIDITY]: { label: "Supply Liquidity", color: "text-primary" },
      [TX_TYPES.WITHDRAW_LIQUIDITY]: { label: "Withdraw Liquidity", color: "text-foreground" },
      [TX_TYPES.BORROW]: { label: "Borrow", color: "text-foreground" },
      [TX_TYPES.REPAY]: { label: "Repay", color: "text-primary" },
      [TX_TYPES.REPAY_WITH_COLLATERAL]: { label: "Repay w/ Collateral", color: "text-primary" },
      [TX_TYPES.LIQUIDATION]: { label: "Liquidation", color: "text-destructive" },
    };
    return labels[type] || { label: type, color: "text-foreground" };
  };

  // Helper to get token symbol from address
  const getTokenSymbol = (tokenAddress: string | null): "WETH" | "USDC" | null => {
    if (!tokenAddress) return null;
    const addr = tokenAddress.toLowerCase();
    if (addr === "0x2ce1d669604f0de603fe0293e5cfe06c0aca1b9e") return "WETH";
    if (addr === "0xc5da3a4443370c017812f6c95cd9d31e20106db8") return "USDC";
    return null;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Transaction History</CardTitle>
      </CardHeader>

      <CardContent>
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Amount</th>
                <th>Time</th>
                <th>Tx</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => {
                const typeInfo = getTypeLabel(tx.type);
                const tokenSymbol = getTokenSymbol(tx.token);

                return (
                  <tr key={tx.id}>
                    <td>
                      <span className={`text-sm font-medium ${typeInfo.color}`}>
                        {typeInfo.label}
                      </span>
                    </td>
                    <td>
                      <span className="text-sm font-mono">
                        {tokenSymbol
                          ? formatTokenAmount(tx.amount, tokenSymbol, true)
                          : `${Number(tx.amount) / 1e6} USDC`}
                      </span>
                    </td>
                    <td>
                      <span className="text-xs text-muted-foreground">
                        {formatTimestamp(tx.timestamp)}
                      </span>
                    </td>
                    <td>
                      <a
                        href={`https://sepolia.arbiscan.io/tx/${tx.hash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-primary hover:text-primary-hover underline"
                      >
                        View ↗
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
