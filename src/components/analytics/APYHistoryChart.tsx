"use client";

/**
 * APY History Chart
 * Line chart showing supply and borrow APY over time
 */

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { useProtocolMetrics } from "@/hooks/useProtocolMetrics";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { format } from "date-fns";

export function APYHistoryChart() {
  const { data: metrics, isLoading } = useProtocolMetrics();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>APY History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-32">
            <div className="loading-spinner mx-auto" />
            <p className="text-sm text-muted-foreground mt-16">Loading chart data...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!metrics || metrics.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>APY History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-32 text-muted-foreground">
            <p className="text-sm">No historical data available</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Prepare chart data (reverse to show oldest first)
  const chartData = metrics
    .slice()
    .reverse()
    .map((m) => ({
      timestamp: format(new Date(Number(m.timestamp) * 1000), "MMM dd HH:mm"),
      supplyAPY: parseFloat(m.supplyAPY),
      borrowAPY: parseFloat(m.borrowAPY),
      utilizationRate: parseFloat(m.utilizationRate),
    }));

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border-2 border-border p-12 rounded shadow-lg">
          <p className="text-xs text-muted-foreground mb-8">{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center justify-between gap-16 mb-4">
              <span className="text-xs font-semibold" style={{ color: entry.color }}>
                {entry.name}:
              </span>
              <span className="text-xs font-mono">{entry.value.toFixed(2)}%</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>APY History</CardTitle>
      </CardHeader>

      <CardContent>
        <div className="h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="0" stroke="hsl(var(--border))" opacity={0.3} />
              <XAxis
                dataKey="timestamp"
                stroke="hsl(var(--muted-foreground))"
                fontSize={11}
                tickMargin={10}
              />
              <YAxis
                stroke="hsl(var(--muted-foreground))"
                fontSize={11}
                tickMargin={10}
                tickFormatter={(value) => `${value}%`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{
                  paddingTop: "20px",
                  fontSize: "12px",
                }}
              />
              <Line
                type="monotone"
                dataKey="supplyAPY"
                name="Supply APY"
                stroke="hsl(var(--success))"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="borrowAPY"
                name="Borrow APY"
                stroke="hsl(var(--destructive))"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="utilizationRate"
                name="Utilization Rate"
                stroke="hsl(var(--warning))"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Legend Description */}
        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-16 text-xs">
          <div className="flex items-start gap-8">
            <div className="w-16 h-2 bg-success rounded mt-4" />
            <div>
              <p className="font-semibold text-success">Supply APY</p>
              <p className="text-muted-foreground">Annual yield for liquidity providers</p>
            </div>
          </div>
          <div className="flex items-start gap-8">
            <div className="w-16 h-2 bg-destructive rounded mt-4" />
            <div>
              <p className="font-semibold text-destructive">Borrow APY</p>
              <p className="text-muted-foreground">Annual interest rate for borrowers</p>
            </div>
          </div>
          <div className="flex items-start gap-8">
            <div className="w-16 h-2 bg-warning rounded mt-4" />
            <div>
              <p className="font-semibold text-warning">Utilization Rate</p>
              <p className="text-muted-foreground">Percentage of supplied assets borrowed</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
