"use client";

import Link from "next/link";
import GlassSurface from "../reactbits/GlassSurface";
import ActionButton from "../ui/ActionButton";

export function ProtocolActions() {
  const actions = [
    {
      title: "Supply & Earn",
      description: "Deposit USDC to the lending pool and earn competitive yield from borrowers",
      href: "/earn",
      icon: "arrow-up-right",
      cta: "Start Earning",
    },
    {
      title: "Borrow Assets",
      description: "Supply WETH as collateral and borrow USDC against your position",
      href: "/borrow",
      icon: "arrow-down-left",
      cta: "Start Borrowing",
    },
  ];

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Quick Actions</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {actions.map((action) => (
          <GlassSurface
            key={action.title}
            className="cursor-target p-6 flex flex-col h-full"
            intensity="medium"
          >
            {/* Icon */}
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                {action.icon === "arrow-up-right" ? (
                  <svg className="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 17L17 7M17 7H7M17 7v10" />
                  </svg>
                ) : (
                  <svg className="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 7L7 17M7 17V7M7 17h10" />
                  </svg>
                )}
              </div>
            </div>

            {/* Title & Description - flex-1 to take available space */}
            <div className="space-y-2 mb-4 flex-1">
              <h3 className="text-xl font-semibold">{action.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {action.description}
              </p>
            </div>

            {/* Button - mt-auto pushes to bottom */}
            <Link href={action.href} className="mt-auto">
              <ActionButton variant="primary" fullWidth>
                {action.cta}
              </ActionButton>
            </Link>
          </GlassSurface>
        ))}
      </div>
    </div>
  );
}
