"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BadgeCheck,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileBadge,
  FileText,
  Loader2,
  MapPin,
  Search,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { formatDate } from "@/components/dashboard/StatusBadge";
import { ProviderAvatar } from "@/components/Providers/ProviderAvatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ApiError, adminApi } from "@/lib/api";
import type { PendingProvider } from "@/types/auth";

const PAGE_SIZE = 10;

const isPdfDocumentUrl = (url: string): boolean => {
  const lower = url.trim().toLowerCase();
  return (
    lower.startsWith("data:application/pdf") || /\.pdf($|[?#])/i.test(lower)
  );
};

export default function AdminVerificationPage() {
  const [Providers, setProviders] = useState<PendingProvider[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const loadPending = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminApi.pendingProviders({
        search,
        page,
        pageSize: PAGE_SIZE,
      });
      setProviders(res.data);
      setTotalItems(res.pagination.totalItems);
      setTotalPages(res.pagination.totalPages);
      setHasNext(res.pagination.hasNext);
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Failed to load pending verification queue."
      );
    } finally {
      setIsLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadPending();
    }, 180);

    return () => clearTimeout(timer);
  }, [loadPending]);

  const handleVerify = async (
    Provider: PendingProvider,
    verified: boolean,
    reason?: string
  ) => {
    setBusyId(Provider.id);
    try {
      await adminApi.verifyProvider(Provider.id, {
        verified,
        ...(reason?.trim() ? { reason: reason.trim() } : {}),
      });

      setProviders((prev) => prev.filter((item) => item.id !== Provider.id));
      setTotalItems((prev) => Math.max(0, prev - 1));
      setRejectingId(null);
      setRejectReason("");

      toast.success(
        verified
          ? `${Provider.name} is now verified and listed on All Providers.`
          : `${Provider.name}'s verification request was rejected.`
      );
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Failed to process verification action."
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Credential Review
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Provider Verification Queue
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review medical credentials before approving Providers for the public
            specialist directory.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <Input
            type="text"
            placeholder="Search name or department..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="bg-white pl-9"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 2 }).map((_, idx) => (
            <div
              key={idx}
              className="h-44 animate-pulse rounded-xl border border-slate-200 bg-white p-6"
            />
          ))}
        </div>
      ) : Providers.length === 0 ? (
        <Card className="border-slate-200 bg-white shadow-xs">
          <CardContent className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <BadgeCheck className="size-10 text-teal-600" />
            <h2 className="text-lg font-semibold text-slate-900">
              No pending verifications
            </h2>
            <p className="max-w-md text-sm text-slate-600">
              {search.trim()
                ? "No pending Providers match that search."
                : "All submitted specialist applications have been reviewed."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {Providers.map((Provider) => {
            const isBusy = busyId === Provider.id;
            const isRejecting = rejectingId === Provider.id;

            return (
              <Card
                key={Provider.id}
                className="border-slate-200 bg-white shadow-xs"
              >
                <CardContent className="space-y-4 p-6">
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                    <div className="flex items-start gap-4">
                      <ProviderAvatar
                        name={Provider.name}
                        src={Provider.profileImage}
                        size="lg"
                      />

                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-lg font-semibold text-slate-900">
                            {Provider.name}
                          </h2>
                          {Provider.department ? (
                            <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-800">
                              {Provider.department}
                            </span>
                          ) : null}
                          <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                            Pending Review
                          </span>
                        </div>

                        <p className="text-xs text-slate-500">{Provider.email}</p>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs text-slate-600">
                          {Provider.clinic ? (
                            <span className="inline-flex items-center gap-1.5">
                              <Building2 className="size-3.5 text-teal-600" />
                              {Provider.clinic}
                            </span>
                          ) : null}
                          {Provider.location ? (
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin className="size-3.5 text-teal-600" />
                              {Provider.location}
                            </span>
                          ) : null}
                          <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                            <FileBadge className="size-3.5 text-teal-600" />
                            License: {Provider.licenseNumber || "Not provided"}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="size-3.5 text-teal-600" />
                            Registered {formatDate(Provider.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center lg:flex-col lg:items-end">
                      <p className="text-base font-bold text-teal-800">
                        {typeof Provider.consultationFee === "number"
                          ? `৳${Provider.consultationFee.toLocaleString()} / visit`
                          : "Fee not set"}
                      </p>

                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          size="sm"
                          disabled={isBusy}
                          onClick={() => handleVerify(Provider, true)}
                          className="gap-1.5"
                        >
                          {isBusy ? (
                            <Loader2 className="size-3.5 animate-spin" />
                          ) : (
                            <CheckCircle2 className="size-3.5" />
                          )}
                          Approve
                        </Button>

                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={isBusy}
                          onClick={() => {
                            if (isRejecting) {
                              setRejectingId(null);
                              setRejectReason("");
                            } else {
                              setRejectingId(Provider.id);
                              setRejectReason("");
                            }
                          }}
                          className="gap-1.5 border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                        >
                          <XCircle className="size-3.5" />
                          {isRejecting ? "Cancel" : "Reject"}
                        </Button>
                      </div>
                    </div>
                  </div>

                  {Provider.bio ? (
                    <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-600">
                      {Provider.bio}
                    </p>
                  ) : null}

                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-700 uppercase">
                        <FileBadge className="size-3.5 text-amber-600" />
                        License Document
                      </span>
                      {Provider.licenseDocumentUrl ? (
                        isPdfDocumentUrl(Provider.licenseDocumentUrl) ? (
                          <a
                            href={Provider.licenseDocumentUrl}
                            download={
                              Provider.licenseDocumentUrl.startsWith("data:")
                                ? `license-${Provider.id}.pdf`
                                : undefined
                            }
                            target={
                              Provider.licenseDocumentUrl.startsWith("data:")
                                ? undefined
                                : "_blank"
                            }
                            rel={
                              Provider.licenseDocumentUrl.startsWith("data:")
                                ? undefined
                                : "noopener noreferrer"
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-white px-3 py-1.5 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-50"
                          >
                            <Download className="size-3.5" />
                            Download License PDF
                          </a>
                        ) : (
                          <a
                            href={Provider.licenseDocumentUrl}
                            download={
                              Provider.licenseDocumentUrl.startsWith("data:")
                                ? `license-${Provider.id}.png`
                                : undefined
                            }
                            target={
                              Provider.licenseDocumentUrl.startsWith("data:")
                                ? undefined
                                : "_blank"
                            }
                            rel={
                              Provider.licenseDocumentUrl.startsWith("data:")
                                ? undefined
                                : "noopener noreferrer"
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-white px-3 py-1.5 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-50"
                          >
                            {Provider.licenseDocumentUrl.startsWith("data:") ? (
                              <Download className="size-3.5" />
                            ) : (
                              <ExternalLink className="size-3.5" />
                            )}
                            {Provider.licenseDocumentUrl.startsWith("data:")
                              ? "Download Full Image"
                              : "Open Full Image"}
                          </a>
                        )
                      ) : (
                        <span className="text-xs text-slate-500">
                          Not provided
                        </span>
                      )}
                    </div>

                    {Provider.licenseDocumentUrl ? (
                      isPdfDocumentUrl(Provider.licenseDocumentUrl) ? (
                        <div className="mt-3 flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-700">
                          <FileText className="size-5 shrink-0 text-amber-600" />
                          <span>
                            PDF credential attached for admin review before
                            approval.
                          </span>
                        </div>
                      ) : (
                        <div className="mt-3 overflow-hidden rounded-lg border border-slate-200 bg-white p-2">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={Provider.licenseDocumentUrl}
                            alt={`${Provider.name} medical license document`}
                            className="max-h-56 w-auto rounded object-contain"
                          />
                        </div>
                      )
                    ) : null}
                  </div>

                  {isRejecting ? (
                    <div className="flex flex-col gap-2.5 rounded-xl border border-rose-200 bg-rose-50/50 p-4 sm:flex-row sm:items-center">
                      <Input
                        placeholder="Provide a short reason for rejection (e.g. license number could not be verified)"
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        disabled={isBusy}
                        className="bg-white"
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        disabled={isBusy}
                        onClick={() =>
                          handleVerify(Provider, false, rejectReason)
                        }
                        className="shrink-0"
                      >
                        {isBusy ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          "Confirm Rejection"
                        )}
                      </Button>
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            );
          })}

          {totalPages > 1 ? (
            <div className="flex items-center justify-center gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="gap-1"
              >
                <ChevronLeft className="size-4" />
                Previous
              </Button>
              <span className="px-2 text-xs text-slate-600">
                Page {page} of {totalPages} ({totalItems} pending)
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!hasNext}
                onClick={() => setPage((p) => p + 1)}
                className="gap-1"
              >
                Next
                <ChevronRight className="size-4" />
              </Button>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
