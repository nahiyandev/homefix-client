"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  MessageSquareQuote,
  Star,
  Trash2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { formatDate } from "@/components/dashboard/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ApiError, adminApi } from "@/lib/api";
import type { AdminReviewItem, ReviewModerationStatus } from "@/types/auth";

const STATUS_TABS = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
] as const;

const STATUS_STYLES: Record<ReviewModerationStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  approved: "border-emerald-200 bg-emerald-50 text-emerald-800",
  rejected: "border-rose-200 bg-rose-50 text-rose-700",
};

export default function AdminReviewModerationPage() {
  const [reviews, setReviews] = useState<AdminReviewItem[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadReviews = async () => {
      setIsLoading(true);
      try {
        const res = await adminApi.reviews({
          status: statusFilter,
          page,
          pageSize: 15,
        });
        if (active) {
          setReviews(res.data || []);
          setTotalItems(res.pagination.totalItems);
          setTotalPages(res.pagination.totalPages);
          setHasNext(res.pagination.hasNext);
        }
      } catch (error) {
        if (active) {
          toast.error(
            error instanceof ApiError
              ? error.message
              : "Failed to load reviews."
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };
    void loadReviews();
    return () => {
      active = false;
    };
  }, [page, statusFilter]);

  const handleModerate = async (
    id: string,
    status: "approved" | "rejected"
  ) => {
    setBusyId(id);
    try {
      const res = await adminApi.moderateReview(id, status);
      setReviews((prev) =>
        prev.map((item) => (item.id === id ? res.review : item))
      );
      toast.success(
        status === "approved"
          ? "Review approved and published."
          : "Review rejected and hidden from public views."
      );
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Failed to update review status."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    try {
      await adminApi.deleteReview(id);
      setReviews((prev) => prev.filter((item) => item.id !== id));
      setTotalItems((prev) => Math.max(0, prev - 1));
      toast.success("Review deleted.");
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "Failed to delete review."
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-200 bg-linear-to-r from-amber-50 via-white to-amber-50/60 p-5 shadow-xs sm:flex-row sm:items-center sm:p-6">
        <div>
          <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-amber-800 uppercase">
            Quality Assurance
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Review Moderation
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Approve, reject, or delete Customer reviews. Only approved reviews
            appear publicly on the home page and specialist profiles.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setStatusFilter(tab.key);
                setPage(1);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === tab.key
                  ? "bg-amber-600 text-white shadow-2xs"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-amber-200 hover:bg-amber-50 hover:text-amber-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <Card className="rounded-2xl border-slate-200 bg-white shadow-xs">
          <CardContent className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <MessageSquareQuote className="size-10 text-amber-600" />
            <h2 className="text-lg font-semibold text-slate-900">
              No reviews in this queue
            </h2>
            <p className="max-w-md text-sm text-slate-600">
              Customer feedback matching the selected moderation filter will
              appear here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-slate-500">
            {totalItems} {totalItems === 1 ? "review" : "reviews"} found
          </p>

          {reviews.map((rev) => {
            const isBusy = busyId === rev.id;
            const currentStatus = rev.moderationStatus || "approved";
            return (
              <Card
                key={rev.id}
                className="rounded-2xl border-slate-200 bg-white shadow-xs"
              >
                <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-start">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-900">
                        {rev.CustomerName}
                      </span>
                      <span className="text-xs text-slate-400">&rarr;</span>
                      <span className="text-sm font-semibold text-teal-800">
                        {rev.ProviderName}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        {rev.department}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${STATUS_STYLES[currentStatus]}`}
                      >
                        {currentStatus}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-0.5 font-semibold text-amber-600">
                        <Star className="size-3.5 fill-amber-400 text-amber-400" />
                        {rev.rating} / 5
                      </span>
                      <span>&middot;</span>
                      <span>{formatDate(rev.createdAt)}</span>
                    </div>

                    <p className="text-sm leading-relaxed text-slate-700">
                      &ldquo;{rev.feedback}&rdquo;
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {currentStatus !== "approved" ? (
                      <Button
                        type="button"
                        size="sm"
                        disabled={isBusy}
                        onClick={() => void handleModerate(rev.id, "approved")}
                        className="h-8 gap-1 bg-emerald-600 text-xs text-white hover:bg-emerald-700"
                      >
                        {isBusy ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="size-3.5" />
                        )}
                        Approve
                      </Button>
                    ) : null}

                    {currentStatus !== "rejected" ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isBusy}
                        onClick={() => void handleModerate(rev.id, "rejected")}
                        className="h-8 gap-1 border-amber-200 text-xs text-amber-800 hover:bg-amber-50"
                      >
                        <XCircle className="size-3.5" />
                        Reject
                      </Button>
                    ) : null}

                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={isBusy}
                      onClick={() => void handleDelete(rev.id)}
                      className="h-8 gap-1 border-rose-200 text-xs text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="size-3.5" />
                      Delete
                    </Button>
                  </div>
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
                Page {page} of {totalPages}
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
