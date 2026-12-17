"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getRoleDashboardPath } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";

export default function DashboardIndexPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading || !user) {
      return;
    }

    router.replace(getRoleDashboardPath(user.role));
  }, [isLoading, router, user]);

  return (
    <div className="flex min-h-[240px] items-center justify-center text-sm text-slate-500">
      Redirecting to your dashboard...
    </div>
  );
}
