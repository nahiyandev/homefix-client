"use client";

import { ExternalLink, Video, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface JitsiVideoModalProps {
  open: boolean;
  meetingLink: string;
  participantName?: string;
  title?: string;
  onClose: () => void;
}

const buildEmbedUrl = (meetingLink: string, displayName?: string): string => {
  const trimmed = meetingLink.trim();
  if (!trimmed) return "";
  try {
    const url = new URL(trimmed);
    const hashParams = [
      "config.prejoinPageEnabled=false",
      "config.disableDeepLinking=true",
      ...(displayName?.trim()
        ? [`userInfo.displayName="${encodeURIComponent(displayName.trim())}"`]
        : []),
    ];
    return `${url.origin}${url.pathname}#${hashParams.join("&")}`;
  } catch {
    return trimmed;
  }
};

export function JitsiVideoModal({
  open,
  meetingLink,
  participantName,
  title = "Video Consultation",
  onClose,
}: JitsiVideoModalProps) {
  if (!open || !meetingLink) return null;

  const isJitsi = meetingLink.toLowerCase().includes("meet.jit.si");
  const embedSrc = isJitsi
    ? buildEmbedUrl(meetingLink, participantName)
    : meetingLink;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-xs sm:p-6"
    >
      <div className="flex h-[85vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-950 shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-4 py-3 text-white">
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-teal-600 text-white">
              <Video className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{title}</p>
              <p className="truncate text-[11px] text-slate-400">
                {meetingLink}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={meetingLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
            >
              Open Tab
              <ExternalLink className="size-3" />
            </a>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              onClick={onClose}
              className="gap-1"
            >
              <X className="size-4" />
              Close
            </Button>
          </div>
        </div>

        <div className="relative flex-1 bg-slate-950">
          {isJitsi ? (
            <iframe
              title={title}
              src={embedSrc}
              allow="camera; microphone; fullscreen; display-capture; autoplay; clipboard-write"
              className="size-full border-0"
            />
          ) : (
            <div className="flex size-full flex-col items-center justify-center gap-4 p-6 text-center text-white">
              <Video className="size-12 text-teal-400" />
              <div className="space-y-1">
                <p className="text-base font-semibold">
                  External Meeting Room Configured
                </p>
                <p className="max-w-md text-xs text-slate-400">
                  This consultation uses an external meeting link. Click below
                  to open the session directly.
                </p>
              </div>
              <a
                href={meetingLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
              >
                <Video className="size-4" />
                Launch Consultation Link
                <ExternalLink className="size-4" />
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
