"use client";

import RobotEntry from "@/components/RobotEntry";

export default function KikoVisual() {
  return (
    <div className="h-[420px] overflow-hidden rounded-3xl bg-surface-secondary">
      <RobotEntry onChatNow={() => document.getElementById("kiko-composer")?.focus()} />
    </div>
  );
}
