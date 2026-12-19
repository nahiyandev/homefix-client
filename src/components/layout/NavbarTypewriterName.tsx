"use client";

import { useEffect, useState } from "react";

interface NavbarTypewriterNameProps {
  name: string;
}

const TYPE_MS = 90;
const DELETE_MS = 40;
const PAUSE_FULL_MS = 2000;
const PAUSE_EMPTY_MS = 350;

export function NavbarTypewriterName({ name }: NavbarTypewriterNameProps) {
  const [count, setCount] = useState(0);
  const [phase, setPhase] = useState<"typing" | "deleting">("typing");

  useEffect(() => {
    if (!name) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      const id = window.setTimeout(() => {
        setCount(name.length);
      }, 0);
      return () => window.clearTimeout(id);
    }

    let timer: number;

    if (phase === "typing") {
      if (count < name.length) {
        timer = window.setTimeout(() => {
          setCount((prev) => Math.min(name.length, prev + 1));
        }, TYPE_MS);
      } else {
        timer = window.setTimeout(() => {
          setPhase("deleting");
        }, PAUSE_FULL_MS);
      }
    } else if (count > 0) {
      timer = window.setTimeout(() => {
        setCount((prev) => Math.max(0, prev - 1));
      }, DELETE_MS);
    } else {
      timer = window.setTimeout(() => {
        setPhase("typing");
      }, PAUSE_EMPTY_MS);
    }

    return () => window.clearTimeout(timer);
  }, [count, name, phase]);

  const visibleText = name.slice(0, count);

  return (
    <span className="relative inline-block max-w-32.5 align-middle text-sm font-medium text-slate-800">
      <span className="sr-only">{name}</span>
      {/* Invisible sizer locks width to full name (up to max-w-32.5) so chip never jitters */}
      <span
        aria-hidden="true"
        className="invisible block truncate pr-2"
      >
        {name}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-0 flex items-center overflow-hidden whitespace-nowrap"
      >
        <span className="truncate">{visibleText}</span>
        <span className="safecare-caret shrink-0 font-normal opacity-80">|</span>
      </span>
    </span>
  );
}
