"use client";

/**
 * Supply Section
 * Container component for collateral and liquidity supply forms
 */

import { SupplyCollateralForm } from "./SupplyCollateralForm";
import { SupplyLiquidityForm } from "./SupplyLiquidityForm";

export function SupplySection() {
  return (
    <div className="space-y-32">
      <div>
        <h2 className="text-2xl font-bold mb-8">Supply</h2>
        <p className="text-sm text-muted-foreground mb-24">
          Supply collateral to borrow against or provide liquidity to earn yield
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-24">
        <SupplyCollateralForm />
        <SupplyLiquidityForm />
      </div>
    </div>
  );
}
