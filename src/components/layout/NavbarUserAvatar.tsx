"use client";

import { useState } from "react";
import Image from "next/image";
import type { UserRole } from "@/types/auth";

interface NavbarUserAvatarProps {
  name: string;
  src?: string;
  role: UserRole;
}

const ROLE_INITIAL_STYLES: Record<UserRole, string> = {
  patient: "bg-teal-100 text-teal-800 border-teal-200",
  operator: "bg-sky-100 text-sky-800 border-sky-200",
  admin: "bg-amber-100 text-amber-800 border-amber-200",
};

const getInitials = (name: string): string => {
  const cleaned = name.replace(/^Dr\.?\s+/i, "").trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "SC";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export function NavbarUserAvatar({ name, src, role }: NavbarUserAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const trimmedSrc = src?.trim() || "";
  const hasPhoto = Boolean(trimmedSrc && trimmedSrc !== failedSrc);
  const initials = getInitials(name);
  const roleTone = ROLE_INITIAL_STYLES[role];

  if (!hasPhoto) {
    return (
      <span
        aria-label={name}
        className={`inline-flex size-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${roleTone}`}
      >
        {initials}
      </span>
    );
  }

  return (
    <span
      aria-label={name}
      className={`relative inline-flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border ${roleTone}`}
    >
      <span
        aria-hidden="true"
        className="safecare-avatar-slide-initial absolute inset-0 flex items-center justify-center text-xs font-semibold"
      >
        {initials}
      </span>
      <span className="safecare-avatar-slide-photo absolute inset-0">
        <Image
          src={trimmedSrc}
          alt={name}
          width={32}
          height={32}
          unoptimized
          onError={() => setFailedSrc(trimmedSrc)}
          className="size-full object-cover"
        />
      </span>
    </span>
  );
}
