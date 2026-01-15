"use client";

/**
 * Portfolio Section
 * Container component for portfolio overview and transaction history
 */

import { PortfolioOverview } from "./PortfolioOverview";
import { TransactionHistory } from "./TransactionHistory";

export function PortfolioSection() {
  return (
    <div className="space-y-32">
      <div>
        <h2 className="text-2xl font-bold mb-8">Portfolio</h2>
        <p className="text-sm text-muted-foreground mb-24">
          View your positions and transaction history
        </p>
      </div>

      <div className="space-y-24">
        <PortfolioOverview />
        <TransactionHistory />
      </div>
    </div>
  );
}
