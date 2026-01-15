"use client";

import dynamic from "next/dynamic";

const Beams = dynamic(() => import("@/components/ui/reactbits/Beams"), {
  ssr: false,
});

export function BackgroundWrapper() {
  return (
    <>
      {/* Beams background */}
      <Beams
        colorOpacity={0.05}
        fullscreen={true}
        className="fixed inset-0 pointer-events-none z-0"
      />
      {/* CSS Glassmorphism overlay - much lighter than Three.js */}
      <div className="fixed inset-0 pointer-events-none z-[1] bg-gradient-to-br from-white/[0.02] via-transparent to-white/[0.02]" />
    </>
  );
}
