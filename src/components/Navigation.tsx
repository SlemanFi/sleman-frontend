"use client";

import { usePathname } from "next/navigation";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useEffect, useState, useRef } from "react";
import { gsap } from "gsap";
import PillNav from "./reactbits/PillNav";

function WalletButton() {
  const [mounted, setMounted] = useState(false);
  const iconRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleMouseEnter = () => {
    if (iconRef.current) {
      gsap.to(iconRef.current, {
        rotate: 360,
        duration: 0.4,
        ease: "power3.out",
      });
    }
  };

  const handleMouseLeave = () => {
    if (iconRef.current) {
      gsap.set(iconRef.current, { rotate: 0 });
    }
  };

  const WalletIcon = () => (
    <div ref={iconRef} className="flex items-center justify-center">
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M21 18V19C21 20.1 20.1 21 19 21H5C3.89 21 3 20.1 3 19V5C3 3.9 3.89 3 5 3H19C20.1 3 21 3.9 21 5V6H12C10.89 6 10 6.9 10 8V16C10 17.1 10.89 18 12 18H21ZM12 16H22V8H12V16ZM16 13.5C15.17 13.5 14.5 12.83 14.5 12C14.5 11.17 15.17 10.5 16 10.5C16.83 10.5 17.5 11.17 17.5 12C17.5 12.83 16.83 13.5 16 13.5Z"
          fill="currentColor"
        />
      </svg>
    </div>
  );

  if (!mounted) {
    return (
      <div className="relative group">
        {/* Star Border Animation */}
        <div className="absolute inset-[-2px] rounded-full overflow-hidden">
          <div className="absolute inset-0 animate-spin-slow">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1 h-1 bg-white/40 rounded-full blur-[2px]" />
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 bg-white/40 rounded-full blur-[2px]" />
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-1 bg-white/40 rounded-full blur-[2px]" />
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-1 bg-white/40 rounded-full blur-[2px]" />
          </div>
        </div>
        <div className="relative w-[42px] h-[42px] rounded-full backdrop-blur-xl bg-white/[0.03] border border-white/[0.08] flex items-center justify-center text-white/60">
          <WalletIcon />
        </div>
      </div>
    );
  }

  return (
    <ConnectButton.Custom>
      {({
        account,
        chain,
        openAccountModal,
        openChainModal,
        openConnectModal,
        mounted: walletMounted,
      }) => {
        const ready = walletMounted;
        const connected = ready && account && chain;

        return (
          <div
            {...(!ready && {
              "aria-hidden": true,
              style: {
                opacity: 0,
                pointerEvents: "none",
                userSelect: "none",
              },
            })}
          >
            {(() => {
              if (!connected) {
                return (
                  <div className="relative group">
                    {/* Star Border Animation */}
                    <div className="absolute inset-[-2px] rounded-full overflow-hidden">
                      <div className="absolute inset-0 animate-spin-slow">
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-white/30 rounded-full blur-[3px] group-hover:bg-white/50" />
                        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-white/30 rounded-full blur-[3px] group-hover:bg-white/50" />
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-white/30 rounded-full blur-[3px] group-hover:bg-white/50" />
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-white/30 rounded-full blur-[3px] group-hover:bg-white/50" />
                      </div>
                    </div>
                    <button
                      onClick={openConnectModal}
                      onMouseEnter={handleMouseEnter}
                      onMouseLeave={handleMouseLeave}
                      className="relative w-[42px] h-[42px] rounded-full backdrop-blur-xl bg-white/[0.03] border border-white/[0.08] flex items-center justify-center text-white/60 hover:text-white/90 hover:border-white/[0.15] transition-all shadow-[0_8px_32px_rgba(0,0,0,0.12),inset_0_1px_0_rgba(255,255,255,0.05)]"
                      aria-label="Connect Wallet"
                    >
                      <WalletIcon />
                    </button>
                  </div>
                );
              }

              if (chain.unsupported) {
                return (
                  <div className="relative group">
                    <div className="absolute inset-[-2px] rounded-full overflow-hidden">
                      <div className="absolute inset-0 animate-spin-slow">
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-red-500/50 rounded-full blur-[3px]" />
                        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-red-500/50 rounded-full blur-[3px]" />
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-red-500/50 rounded-full blur-[3px]" />
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-red-500/50 rounded-full blur-[3px]" />
                      </div>
                    </div>
                    <button
                      onClick={openChainModal}
                      onMouseEnter={handleMouseEnter}
                      onMouseLeave={handleMouseLeave}
                      className="relative w-[42px] h-[42px] rounded-full backdrop-blur-xl bg-white/[0.03] border border-red-500/30 flex items-center justify-center text-red-400 hover:border-red-500/50 transition-all shadow-[0_8px_32px_rgba(0,0,0,0.12)]"
                      aria-label="Wrong Network"
                    >
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM13 17H11V15H13V17ZM13 13H11V7H13V13Z"
                          fill="currentColor"
                        />
                      </svg>
                    </button>
                  </div>
                );
              }

              return (
                <div className="relative group">
                  {/* Star Border Animation */}
                  <div className="absolute inset-[-2px] rounded-full overflow-hidden">
                    <div className="absolute inset-0 animate-spin-slow">
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-white/30 rounded-full blur-[3px] group-hover:bg-white/50" />
                      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-white/30 rounded-full blur-[3px] group-hover:bg-white/50" />
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-white/30 rounded-full blur-[3px] group-hover:bg-white/50" />
                      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-white/30 rounded-full blur-[3px] group-hover:bg-white/50" />
                    </div>
                  </div>
                  <button
                    onClick={openAccountModal}
                    onMouseEnter={handleMouseEnter}
                    onMouseLeave={handleMouseLeave}
                    className="relative w-[42px] h-[42px] rounded-full backdrop-blur-xl bg-white/[0.03] border border-white/[0.08] flex items-center justify-center text-white/60 hover:text-white/90 hover:border-white/[0.15] transition-all shadow-[0_8px_32px_rgba(0,0,0,0.12),inset_0_1px_0_rgba(255,255,255,0.05)]"
                    aria-label="Account"
                  >
                    {account.ensAvatar ? (
                      <img
                        src={account.ensAvatar}
                        alt="Avatar"
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <WalletIcon />
                    )}
                  </button>
                </div>
              );
            })()}
          </div>
        );
      }}
    </ConnectButton.Custom>
  );
}

export function Navigation() {
  const pathname = usePathname();

  const navItems = [
    { label: "Dashboard", href: "/" },
    { label: "Earn", href: "/earn" },
    { label: "Borrow", href: "/borrow" },
    { label: "Faucet", href: "/faucet" },
  ];

  // Determine active href based on pathname
  const getActiveHref = () => {
    if (pathname === "/") return "/";
    const match = navItems.find(
      (item) => item.href !== "/" && pathname.startsWith(item.href)
    );
    return match?.href || "/";
  };

  return (
    <header className="sticky top-0 z-50 w-full">
      <div className="max-w-[1600px] mx-auto flex items-center justify-center px-6 py-4">
        <PillNav
          items={navItems}
          activeHref={getActiveHref()}
          initialLoadAnimation={false}
          walletSlot={<WalletButton />}
        />
      </div>
    </header>
  );
}
