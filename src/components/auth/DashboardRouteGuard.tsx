"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export function DashboardRouteGuard() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) {
      return;
    }

    const isDashboardPath =
      pathname === "/dashboard" || pathname.startsWith("/dashboard/");

    if (isDashboardPath && !user) {
      router.replace("/login");
    }
  }, [isLoading, pathname, router, user]);

  return null;
}
