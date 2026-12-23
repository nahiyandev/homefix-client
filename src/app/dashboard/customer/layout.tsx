import type { ReactNode } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

export default function CustomerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <ProtectedRoute allowedRoles={["Customer"]}>{children}</ProtectedRoute>;
}
