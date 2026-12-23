"use client";

import { useState } from "react";
import Image from "next/image";

interface ProviderAvatarProps {
  name: string;
  src?: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<ProviderAvatarProps["size"]>, string> = {
  sm: "size-8 text-xs",
  md: "size-12 text-sm",
  lg: "size-16 text-lg",
  xl: "size-24 text-2xl",
};

const SIZE_PIXELS: Record<NonNullable<ProviderAvatarProps["size"]>, number> = {
  sm: 32,
  md: 48,
  lg: 64,
  xl: 96,
};

const getInitials = (name: string): string => {
  const cleaned = name.replace(/^Dr\.?\s+/i, "").trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "SC";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export function ProviderAvatar({
  name,
  src,
  size = "md",
  className = "",
}: ProviderAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(src && src !== failedSrc);
  const pixelSize = SIZE_PIXELS[size];

  if (showImage && src) {
    return (
      <Image
        src={src}
        alt={name}
        width={pixelSize}
        height={pixelSize}
        unoptimized
        onError={() => setFailedSrc(src)}
        className={`${SIZE_CLASSES[size]} shrink-0 rounded-full border border-teal-100 object-cover bg-teal-50 ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={`${SIZE_CLASSES[size]} inline-flex shrink-0 items-center justify-center rounded-full border border-teal-200 bg-teal-50 font-semibold text-teal-800 ${className}`}
    >
      {getInitials(name)}
    </div>
  );
}
