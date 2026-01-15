"use client";

import { useProtocolMetrics } from "@/hooks/useProtocolMetrics";
import GlassSurface from "../reactbits/GlassSurface";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export function UnifiedChart() {
  const { data: metrics, isLoading } = useProtocolMetrics(50);

  const chartData =
    metrics?.map((m) => ({
      timestamp: new Date(Number(m.timestamp) * 1000).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      supplyAPY: parseFloat(m.supplyAPY),
      borrowAPY: parseFloat(m.borrowAPY),
      utilization: parseFloat(m.utilizationRate),
    })) || [];

  // Reverse to show chronological order
  const sortedData = [...chartData].reverse();

  if (isLoading) {
    return (
      <GlassSurface className="cursor-target p-6 space-y-4" intensity="medium">
        <h2 className="text-2xl font-bold">Protocol Metrics</h2>
        <div className="h-[300px] flex items-center justify-center">
          <div className="text-muted-foreground">Loading chart data...</div>
        </div>
      </GlassSurface>
    );
  }

  if (sortedData.length === 0) {
    return (
      <GlassSurface className="cursor-target p-6 space-y-4" intensity="medium">
        <h2 className="text-2xl font-bold">Protocol Metrics</h2>
        <div className="h-[300px] flex items-center justify-center">
          <div className="text-muted-foreground">No metrics data available</div>
        </div>
      </GlassSurface>
    );
  }

  return (
    <GlassSurface className="cursor-target p-6 space-y-4" intensity="medium">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Protocol Metrics</h2>
        <div className="flex gap-4 text-xs">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-primary" />
            <span className="text-muted-foreground">Supply APY</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-[#FF6B6B]" />
            <span className="text-muted-foreground">Borrow APY</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-[#FFD93D]" />
            <span className="text-muted-foreground">Utilization</span>
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={sortedData}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
          <XAxis
            dataKey="timestamp"
            stroke="rgba(255,255,255,0.5)"
            tick={{ fontSize: 12 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="rgba(255,255,255,0.5)"
            tick={{ fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => `${value}%`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "rgba(10, 10, 20, 0.95)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "8px",
              backdropFilter: "blur(10px)",
            }}
            labelStyle={{ color: "rgba(255,255,255,0.7)" }}
            formatter={(value) => [`${typeof value === 'number' ? value.toFixed(2) : value}%`, ""]}
          />
          <Line
            type="monotone"
            dataKey="supplyAPY"
            stroke="#12AAFF"
            name="Supply APY"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: "#12AAFF" }}
          />
          <Line
            type="monotone"
            dataKey="borrowAPY"
            stroke="#FF6B6B"
            name="Borrow APY"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: "#FF6B6B" }}
          />
          <Line
            type="monotone"
            dataKey="utilization"
            stroke="#FFD93D"
            name="Utilization"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: "#FFD93D" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </GlassSurface>
  );
}
