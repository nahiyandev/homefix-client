"use client";

import Link from "next/link";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";

export default function Home() {
  const { user, isLoading, logout } = useAuth();

  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-background px-6 py-16 text-center text-foreground">
      <div className="flex max-w-md flex-col items-center gap-4">
        <h1 className="text-4xl font-semibold tracking-tight">SafeCare</h1>
        <p className="text-lg text-muted-foreground">
          Telehealth &amp; Specialist Care Booking Platform
        </p>
        <p className="text-sm text-muted-foreground">
          Setup complete - features coming in the next steps.
        </p>

        <div className="pt-2">
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Restoring session...</p>
          ) : user ? (
            <div className="flex flex-col items-center gap-3 rounded-lg border border-border px-5 py-4">
              <div className="space-y-0.5 text-sm">
                <p className="font-medium">{user.name}</p>
                <p className="text-muted-foreground">{user.email}</p>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  Role: {user.role}
                </p>
              </div>
              <Button type="button" variant="outline" onClick={logout}>
                <LogOut className="size-4" />
                Log out
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/login">
                <Button type="button" size="lg">
                  Sign in
                </Button>
              </Link>
              <Link href="/register">
                <Button type="button" variant="outline" size="lg">
                  Register
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
