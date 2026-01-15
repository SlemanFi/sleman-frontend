"use client";

/**
 * Liquidations Table
 * Displays recent liquidation events from the protocol
 */

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { useLiquidations } from "@/hooks/useLiquidations";
import { formatTokenAmount, formatAddress, formatTimestamp } from "@/lib/format";

export function LiquidationsTable() {
  const { data: liquidations, isLoading } = useLiquidations(20);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Liquidations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-32">
            <div className="loading-spinner mx-auto" />
            <p className="text-sm text-muted-foreground mt-16">Loading liquidations...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!liquidations || liquidations.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Liquidations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-32 text-muted-foreground">
            <p className="text-sm">No liquidations yet</p>
            <p className="text-xs mt-8">Liquidation events will appear here when they occur</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Helper to get token symbol from address
  const getTokenSymbol = (tokenAddress: string): "WETH" | "USDC" => {
    const addr = tokenAddress.toLowerCase();
    if (addr === "0x2ce1d669604f0de603fe0293e5cfe06c0aca1b9e") return "WETH";
    return "USDC";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Liquidations</CardTitle>
      </CardHeader>

      <CardContent>
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Borrower</th>
                <th>Debt Repaid</th>
                <th>Collateral Seized</th>
                <th>To Protocol</th>
                <th>Time</th>
                <th>Tx</th>
              </tr>
            </thead>
            <tbody>
              {liquidations.map((liq) => {
                const borrowTokenSymbol = getTokenSymbol(liq.borrowToken);
                const collateralTokenSymbol = getTokenSymbol(liq.collateralToken);

                return (
                  <tr key={liq.id}>
                    <td>
                      <a
                        href={`https://sepolia.arbiscan.io/address/${liq.borrower}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-mono text-primary hover:text-primary-hover underline"
                      >
                        {formatAddress(liq.borrower, 4)}
                      </a>
                    </td>
                    <td>
                      <span className="text-sm font-mono text-destructive">
                        {formatTokenAmount(liq.debtRepaid, borrowTokenSymbol, true)}
                      </span>
                    </td>
                    <td>
                      <span className="text-sm font-mono text-warning">
                        {formatTokenAmount(liq.collateralSeized, collateralTokenSymbol, true)}
                      </span>
                    </td>
                    <td>
                      <span className="text-sm font-mono text-muted-foreground">
                        {formatTokenAmount(liq.collateralToProtocol, collateralTokenSymbol, true)}
                      </span>
                    </td>
                    <td>
                      <span className="text-xs text-muted-foreground">
                        {formatTimestamp(liq.timestamp)}
                      </span>
                    </td>
                    <td>
                      <a
                        href={`https://sepolia.arbiscan.io/tx/${liq.hash}`}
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

        {/* Summary Stats */}
        {liquidations.length > 0 && (
          <div className="mt-24 p-16 border-2 border-destructive/30 bg-destructive/5 rounded">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-16 text-sm">
              <div>
                <p className="text-xs text-muted-foreground mb-4">Total Liquidations</p>
                <p className="font-bold font-mono text-destructive">{liquidations.length}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-4">Total Debt Repaid</p>
                <p className="font-bold font-mono text-destructive">
                  {(() => {
                    const total = liquidations.reduce(
                      (sum, liq) => sum + liq.debtRepaid,
                      0n
                    );
                    return formatTokenAmount(total, "USDC", true);
                  })()}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-4">Avg Health Factor</p>
                <p className="font-bold font-mono text-warning">{"< 1.0"}</p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
