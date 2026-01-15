"use client";

import dynamic from "next/dynamic";

const TargetCursor = dynamic(
  () => import("@/components/reactbits/TargetCursor"),
  { ssr: false }
);

export function CursorWrapper() {
  return (
    <TargetCursor
      targetSelector=".cursor-target"
      spinDuration={3}
      hideDefaultCursor={true}
    />
  );
}
