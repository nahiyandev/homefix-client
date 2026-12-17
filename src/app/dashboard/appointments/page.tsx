"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getRoleDashboardPath } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";

export default function DashboardAppointmentsRedirectPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading || !user) {
      return;
    }

    if (user.role === "patient") {
      router.replace("/dashboard/patient/appointments");
      return;
    }

    if (user.role === "operator") {
      router.replace("/dashboard/operator/patients");
      return;
    }

    router.replace(getRoleDashboardPath(user.role));
  }, [isLoading, router, user]);

  return (
    <div className="flex min-h-[240px] items-center justify-center text-sm text-slate-500">
      Opening appointments...
    </div>
  );
}
