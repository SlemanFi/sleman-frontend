"use client";

import Link from "next/link";
import GlassSurface from "../reactbits/GlassSurface";
import { formatUnits } from "viem";

interface MarketCardProps {
  market: {
    id: string;
    name: string;
    symbol: string;
    supplyAPY?: string;
    borrowAPY?: string;
    totalSupply?: bigint;
    totalBorrow?: bigint;
    utilization: string;
    tvl?: bigint;
  };
  type: "earn" | "borrow";
}

function formatUSD(value: bigint | undefined, decimals: number = 6): string {
  if (!value) return "$0";
  const num = parseFloat(formatUnits(value, decimals));
  if (num >= 1_000_000) {
    return `$${(num / 1_000_000).toFixed(2)}M`;
  }
  if (num >= 1_000) {
    return `$${(num / 1_000).toFixed(2)}K`;
  }
  return `$${num.toFixed(2)}`;
}

export function MarketCard({ market, type }: MarketCardProps) {
  const apy = type === "earn" ? market.supplyAPY : market.borrowAPY;
  const total = type === "earn" ? market.totalSupply : market.totalBorrow;

  return (
    <Link href={`/${type}/${market.id}`}>
      <GlassSurface
        className="cursor-target p-6 space-y-4 transition-transform hover:scale-[1.02]"
        intensity="medium"
      >
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center font-bold text-lg">
            {market.symbol.slice(0, 2)}
          </div>
          <div>
            <h3 className="text-xl font-bold">{market.name}</h3>
            <p className="text-sm text-muted-foreground">
              {type === "earn" ? "Supply Market" : "Borrow Market"}
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">
              {type === "earn" ? "Supply APY" : "Borrow APY"}
            </span>
            <span className="text-2xl font-bold text-primary font-mono">
              {parseFloat(apy || "0").toFixed(2)}%
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">
              Total {type === "earn" ? "Supply" : "Borrowed"}
            </span>
            <span className="text-sm font-medium font-mono">
              {formatUSD(total)}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Utilization</span>
            <span className="text-sm font-medium font-mono">
              {parseFloat(market.utilization).toFixed(2)}%
            </span>
          </div>

          {market.tvl && (
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">TVL</span>
              <span className="text-sm font-medium font-mono">
                {formatUSD(market.tvl)}
              </span>
            </div>
          )}
        </div>

        {/* CTA Hint */}
        <div className="pt-2 border-t border-border/50">
          <span className="text-sm text-primary font-medium">
            View Market →
          </span>
        </div>
      </GlassSurface>
    </Link>
  );
}
