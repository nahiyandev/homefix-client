"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Ban,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Search,
  ShieldAlert,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { formatDate } from "@/components/dashboard/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { ApiError, adminApi } from "@/lib/api";
import type { AuthUser, UserRole } from "@/types/auth";

const PAGE_LIMIT = 10;

const ROLE_STYLES: Record<UserRole, string> = {
  Customer: "border-teal-200 bg-teal-50 text-teal-800",
  operator: "border-sky-200 bg-sky-50 text-sky-800",
  admin: "border-amber-200 bg-amber-50 text-amber-800",
};

export default function AdminUsersPage() {
  const { user: currentAdmin } = useAuth();

  const [users, setUsers] = useState<AuthUser[]>([]);
  const [roleFilter, setRoleFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const [pendingAdminPromotionId, setPendingAdminPromotionId] = useState<
    string | null
  >(null);
  const [exportingCsv, setExportingCsv] = useState(false);

  const handleExportCsv = async () => {
    setExportingCsv(true);
    try {
      await adminApi.exportCsv("users");
      toast.success("Users CSV exported.");
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Failed to export users CSV."
      );
    } finally {
      setExportingCsv(false);
    }
  };

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminApi.users({
        role: roleFilter,
        search,
        page,
        pageSize: PAGE_LIMIT,
      });
      setUsers(res.data);
      setTotal(res.pagination.totalItems);
      setTotalPages(res.pagination.totalPages);
      setHasNext(res.pagination.hasNext);
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "Failed to load users."
      );
    } finally {
      setIsLoading(false);
    }
  }, [page, roleFilter, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadUsers();
    }, 180);

    return () => clearTimeout(timer);
  }, [loadUsers]);

  const applyRoleChange = async (targetUser: AuthUser, nextRole: UserRole) => {
    setBusyUserId(targetUser.id);
    try {
      const res = await adminApi.updateUserRole(targetUser.id, nextRole);
      setUsers((prev) =>
        prev.map((item) => (item.id === targetUser.id ? res.user : item))
      );
      setPendingAdminPromotionId(null);
      toast.success(`Updated ${targetUser.name}'s role to ${nextRole}.`);
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Failed to change user role."
      );
    } finally {
      setBusyUserId(null);
    }
  };

  const handleRoleSelect = (targetUser: AuthUser, nextRole: UserRole) => {
    if (nextRole === targetUser.role) {
      return;
    }

    // Require second inline confirmation before granting admin role
    if (nextRole === "admin") {
      setPendingAdminPromotionId(targetUser.id);
      return;
    }

    setPendingAdminPromotionId(null);
    void applyRoleChange(targetUser, nextRole);
  };

  const handleToggleSuspend = async (targetUser: AuthUser) => {
    const nextSuspended = !Boolean(targetUser.isSuspended);
    setBusyUserId(targetUser.id);
    try {
      const res = await adminApi.updateUserSuspension(
        targetUser.id,
        nextSuspended
      );
      setUsers((prev) =>
        prev.map((item) => (item.id === targetUser.id ? res.user : item))
      );
      toast.success(
        nextSuspended
          ? `${targetUser.name} has been suspended.`
          : `${targetUser.name} has been reactivated.`
      );
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Failed to update account status."
      );
    } finally {
      setBusyUserId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Access Control
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            User Management
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage platform roles and account access across all registered
            users.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={exportingCsv}
            onClick={() => void handleExportCsv()}
            className="gap-1.5 border-amber-200 bg-white text-amber-800 hover:bg-amber-50"
          >
            {exportingCsv ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Download className="size-3.5" />
            )}
            Export CSV
          </Button>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              type="text"
              placeholder="Search name or email..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="bg-white pl-9"
            />
          </div>

          <select
            aria-label="Filter by role"
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            className="flex h-8 rounded-lg border border-input bg-white px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="all">All Roles</option>
            <option value="Customer">Customers</option>
            <option value="operator">Providers / Operators</option>
            <option value="admin">Admins</option>
          </select>
        </div>
      </div>

      <p className="text-xs text-slate-500">
        {isLoading
          ? "Loading users..."
          : `${total} ${total === 1 ? "user" : "users"} found`}
      </p>

      {isLoading ? (
        <Card className="border-slate-200 bg-white shadow-xs">
          <CardContent className="space-y-3 p-6">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div
                key={idx}
                className="h-12 animate-pulse rounded-lg bg-slate-100"
              />
            ))}
          </CardContent>
        </Card>
      ) : users.length === 0 ? (
        <Card className="border-slate-200 bg-white shadow-xs">
          <CardContent className="flex flex-col items-center gap-2.5 px-6 py-14 text-center">
            <Users className="size-9 text-teal-600" />
            <h2 className="text-base font-semibold text-slate-900">
              No users match this filter
            </h2>
            <p className="text-sm text-slate-500">
              Try clearing your search or switching the role filter.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="overflow-hidden border-slate-200 bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">User</th>
                    <th className="px-5 py-3.5 font-semibold">Role</th>
                    <th className="px-5 py-3.5 font-semibold">Verification</th>
                    <th className="px-5 py-3.5 font-semibold">Status</th>
                    <th className="px-5 py-3.5 font-semibold">Joined</th>
                    <th className="px-5 py-3.5 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {users.map((item) => {
                    const isSelf = currentAdmin?.id === item.id;
                    const isBusy = busyUserId === item.id;
                    const isConfirmingAdmin =
                      pendingAdminPromotionId === item.id;

                    return (
                      <tr key={item.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-slate-900">
                            {item.name}
                            {isSelf ? (
                              <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                                You
                              </span>
                            ) : null}
                          </p>
                          <p className="text-xs text-slate-500">{item.email}</p>
                        </td>

                        <td className="whitespace-nowrap px-5 py-3.5">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${ROLE_STYLES[item.role]}`}
                          >
                            {item.role}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-5 py-3.5 text-xs">
                          {item.role === "operator" ? (
                            item.isVerified ? (
                              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-medium text-emerald-800">
                                Verified
                              </span>
                            ) : (
                              <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 font-medium text-amber-800">
                                Unverified
                              </span>
                            )
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>

                        <td className="whitespace-nowrap px-5 py-3.5 text-xs">
                          {item.isSuspended ? (
                            <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 font-medium text-rose-700">
                              Suspended
                            </span>
                          ) : (
                            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-medium text-emerald-700">
                              Active
                            </span>
                          )}
                        </td>

                        <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-600">
                          {formatDate(item.createdAt)}
                        </td>

                        <td className="whitespace-nowrap px-5 py-3.5 text-right">
                          {isSelf ? (
                            <span className="text-xs text-slate-400">
                              Protected (own account)
                            </span>
                          ) : isConfirmingAdmin ? (
                            <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1">
                              <ShieldAlert className="size-3.5 text-amber-700" />
                              <span className="text-xs font-medium text-amber-900">
                                Grant Admin?
                              </span>
                              <Button
                                type="button"
                                size="xs"
                                disabled={isBusy}
                                onClick={() => applyRoleChange(item, "admin")}
                              >
                                {isBusy ? (
                                  <Loader2 className="size-3 animate-spin" />
                                ) : (
                                  "Confirm"
                                )}
                              </Button>
                              <Button
                                type="button"
                                size="xs"
                                variant="ghost"
                                disabled={isBusy}
                                onClick={() =>
                                  setPendingAdminPromotionId(null)
                                }
                              >
                                Cancel
                              </Button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-2">
                              <select
                                aria-label={`Change role for ${item.name}`}
                                value={item.role}
                                disabled={isBusy}
                                onChange={(e) =>
                                  handleRoleSelect(
                                    item,
                                    e.target.value as UserRole
                                  )
                                }
                                className="h-7 rounded-md border border-input bg-white px-2 text-xs outline-none focus-visible:border-ring"
                              >
                                <option value="Customer">Customer</option>
                                <option value="operator">Operator</option>
                                <option value="admin">Admin</option>
                              </select>

                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                disabled={isBusy}
                                onClick={() => handleToggleSuspend(item)}
                                className={`gap-1 ${
                                  item.isSuspended
                                    ? "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                                    : "border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                                }`}
                              >
                                {isBusy ? (
                                  <Loader2 className="size-3.5 animate-spin" />
                                ) : item.isSuspended ? (
                                  <CheckCircle2 className="size-3.5" />
                                ) : (
                                  <Ban className="size-3.5" />
                                )}
                                {item.isSuspended ? "Reactivate" : "Suspend"}
                              </Button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {totalPages > 1 ? (
            <div className="flex items-center justify-center gap-2">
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
