"use client";

import { useEffect, useState } from "react";
import { Timer } from "lucide-react";

interface HoldCountdownBadgeProps {
  holdExpiresAt?: string;
}

export function HoldCountdownBadge({
  holdExpiresAt,
}: HoldCountdownBadgeProps) {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!holdExpiresAt) return;
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 30000);
    return () => window.clearInterval(interval);
  }, [holdExpiresAt]);

  if (!holdExpiresAt) {
    return null;
  }

  const expiryMs = new Date(holdExpiresAt).getTime();
  if (Number.isNaN(expiryMs)) {
    return null;
  }

  const remainingMs = expiryMs - nowMs;
  if (remainingMs <= 0) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700">
        <Timer className="size-3" />
        Slot hold expired
      </span>
    );
  }

  const minutesLeft = Math.ceil(remainingMs / 60000);
  const label =
    minutesLeft <= 1
      ? "Pay within 1 minute"
      : `Pay within ${minutesLeft} minutes`;

  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
      <Timer className="size-3 text-amber-600" />
      {label}
    </span>
  );
}
