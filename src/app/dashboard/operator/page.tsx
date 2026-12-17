"use client";

import Link from "next/link";
import { Stethoscope, UserCircle } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";

export default function OperatorDashboardPlaceholderPage() {
  const { user } = useAuth();

  return (
    <ProtectedRoute allowedRoles={["operator"]}>
      <div className="space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Doctor / Operator Workspace
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Welcome, {user?.name || "Doctor"}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            The Doctor/Operator dashboard tools (availability slots and patient
            appointment management) are coming soon.
          </p>
        </div>

        <Card className="border-slate-200 bg-white shadow-xs">
          <CardContent className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <Stethoscope className="size-5" />
              </span>
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Keep Your Specialist Profile Up to Date
                </h2>
                <p className="mt-0.5 text-sm text-slate-600">
                  Update your clinic details, consultation fee, bio, and profile
                  photo anytime from My Profile.
                </p>
              </div>
            </div>

            <Link href="/profile" className="shrink-0">
              <Button type="button" className="gap-2">
                <UserCircle className="size-4" />
                Open My Profile
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
