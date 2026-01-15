"use client";

/**
 * Borrow Section
 * Container component for borrowing interface and health factor display
 */

import { BorrowForm } from "./BorrowForm";
import { HealthFactorDisplay } from "./HealthFactorDisplay";

export function BorrowSection() {
  return (
    <div className="space-y-32">
      <div>
        <h2 className="text-2xl font-bold mb-8">Borrow</h2>
        <p className="text-sm text-muted-foreground mb-24">
          Borrow USDC against your collateral and monitor your health factor
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-24">
        <BorrowForm />
        <HealthFactorDisplay />
      </div>
    </div>
  );
}
