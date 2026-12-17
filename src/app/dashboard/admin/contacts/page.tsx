"use client";

import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Inbox,
  Mail,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { formatDate } from "@/components/dashboard/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { adminApi, ApiError } from "@/lib/api";
import type { ContactMessage } from "@/types/auth";

const PAGE_LIMIT = 10;

export default function AdminContactsPage() {
  const [contacts, setContacts] = useState<ContactMessage[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadContacts = async () => {
      setIsLoading(true);
      try {
        const res = await adminApi.contacts({ page, pageSize: PAGE_LIMIT });
        if (active) {
          setContacts(res.data);
          setTotal(res.pagination.totalItems);
          setTotalPages(res.pagination.totalPages);
          setHasNext(res.pagination.hasNext);
        }
      } catch (error) {
        if (active) {
          toast.error(
            error instanceof ApiError
              ? error.message
              : "Failed to load contact messages."
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadContacts();

    return () => {
      active = false;
    };
  }, [page]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Support Inbox
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Contact Messages
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Messages submitted by visitors and patients through the Contact
            page.
          </p>
        </div>

        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
          <Mail className="size-3.5 text-teal-600" />
          {total} {total === 1 ? "message" : "messages"}
        </span>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-32 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      ) : contacts.length === 0 ? (
        <Card className="border-slate-200 bg-white shadow-xs">
          <CardContent className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <span className="inline-flex size-12 items-center justify-center rounded-full bg-teal-50 text-teal-600">
              <Inbox className="size-6" />
            </span>
            <h2 className="text-lg font-semibold text-slate-900">
              No contact messages yet
            </h2>
            <p className="max-w-md text-sm text-slate-600">
              Messages submitted from the Contact SafeCare form will appear here
              automatically.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="space-y-4">
            {contacts.map((item) => (
              <Card
                key={item.id}
                className="border-slate-200 bg-white shadow-xs"
              >
                <CardContent className="space-y-3 p-5">
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                    <div className="space-y-1">
                      <h2 className="text-base font-semibold text-slate-900">
                        {item.subject}
                      </h2>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                          <User className="size-3.5 text-teal-600" />
                          {item.name}
                        </span>
                        <a
                          href={`mailto:${item.email}`}
                          className="inline-flex items-center gap-1.5 text-teal-700 hover:underline"
                        >
                          <Mail className="size-3.5" />
                          {item.email}
                        </a>
                      </div>
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-slate-500">
                      <Clock className="size-3.5 text-slate-400" />
                      {formatDate(item.createdAt)}
                    </span>
                  </div>

                  <p className="whitespace-pre-line rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-sm leading-relaxed text-slate-700">
                    {item.message}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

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
        </>
      )}
    </div>
  );
}
