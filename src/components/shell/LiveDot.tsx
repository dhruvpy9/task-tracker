"use client";

import { useStore } from "@/lib/store";
import { cx } from "@/components/ui/primitives";

const LABEL = { live: "Live — syncing in real time", connecting: "Connecting…", offline: "Offline — changes will sync when reconnected" };

export function LiveDot({ withLabel }: { withLabel?: boolean }) {
  const { live } = useStore();
  return (
    <span className="inline-flex items-center gap-1.5" title={LABEL[live]} aria-label={LABEL[live]} role="status">
      <span className="relative flex h-2 w-2">
        {live === "live" && <span className="absolute inset-0 animate-ping rounded-full bg-green opacity-40 [animation-duration:2.4s]" />}
        <span
          className={cx(
            "relative h-2 w-2 rounded-full",
            live === "live" ? "bg-green" : live === "connecting" ? "anim-shimmer bg-amber-ring" : "bg-faint",
          )}
        />
      </span>
      {withLabel && <span className="text-[12px] text-muted">{live === "live" ? "Live" : live === "connecting" ? "Connecting" : "Offline"}</span>}
    </span>
  );
}
