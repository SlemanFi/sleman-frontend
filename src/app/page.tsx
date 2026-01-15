"use client";

/**
 * Dashboard Page
 * Overview of user positions and protocol metrics
 */

import {
  DashboardStats,
  HealthFactorCard,
  PortfolioSummary,
  ActivityFeed,
  ProtocolActions,
  UnifiedChart,
} from "@/components/dashboard";

export default function DashboardPage() {
  return (
    <div className="min-h-screen p-6 md:p-8">
      <div className="max-w-400 mx-auto space-y-8">
        {/* Hero Section */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Overview of your lending positions and protocol activity
          </p>
        </div>

        {/* Top Stats Grid */}
        <DashboardStats />

        {/* Main Content - 2 Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - 2/3 width */}
          <div className="lg:col-span-2 text-sm space-y-6">
            <PortfolioSummary />
            <UnifiedChart />
            <ProtocolActions />
          </div>

          {/* Right Column - 1/3 width */}
          <div className="space-y-6">
            <HealthFactorCard />
            <ActivityFeed />
          </div>
        </div>
      </div>
    </div>
  );
}
