"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError, authApi } from "@/lib/api";

const UPPER_REGEX = /[A-Z]/;
const LOWER_REGEX = /[a-z]/;

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = (searchParams.get("token") || "").trim();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!token) {
      setError("Reset token is missing. Please request a new reset link.");
      return;
    }

    if (
      password.length < 6 ||
      !UPPER_REGEX.test(password) ||
      !LOWER_REGEX.test(password)
    ) {
      setError(
        "Password must be at least 6 characters with 1 uppercase and 1 lowercase letter."
      );
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      await authApi.resetPassword(token, password);
      setDone(true);
      toast.success("Password updated successfully. Please sign in.");
      window.setTimeout(() => {
        router.push("/login");
      }, 1400);
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? err.message
          : "Invalid or expired reset link. Please request a new one."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="space-y-1 text-center">
        <CardTitle className="text-2xl font-semibold tracking-tight">
          Set a new password
        </CardTitle>
        <CardDescription>
          Choose a strong password for your SafeCare account.
        </CardDescription>
      </CardHeader>

      <CardContent>
        {!token ? (
          <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-center text-xs text-amber-900">
            <p className="font-semibold">Missing or invalid reset link.</p>
            <Link
              href="/forgot-password"
              className="inline-block font-semibold text-teal-700 underline"
            >
              Request a new password reset link
            </Link>
          </div>
        ) : done ? (
          <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center">
            <CheckCircle2 className="mx-auto size-8 text-emerald-600" />
            <p className="text-sm font-semibold text-emerald-900">
              Password updated!
            </p>
            <p className="text-xs text-emerald-800">
              Redirecting you to sign in...
            </p>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reset-password">New Password</Label>
              <Input
                id="reset-password"
                type="password"
                autoComplete="new-password"
                placeholder="Min 6 chars, 1 uppercase, 1 lowercase"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError("");
                }}
                disabled={submitting}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="reset-confirm">Confirm New Password</Label>
              <Input
                id="reset-confirm"
                type="password"
                autoComplete="new-password"
                placeholder="Re-enter your new password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (error) setError("");
                }}
                disabled={submitting}
              />
            </div>

            {error ? <p className="text-xs text-destructive">{error}</p> : null}

            <Button
              type="submit"
              size="lg"
              className="w-full gap-2"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Updating password...
                </>
              ) : (
                <>
                  <KeyRound className="size-4" />
                  Update Password
                </>
              )}
            </Button>
          </form>
        )}
      </CardContent>

      <CardFooter className="justify-center text-sm text-muted-foreground">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 font-medium text-foreground underline underline-offset-4 hover:text-primary"
        >
          <ArrowLeft className="size-3.5" />
          Back to Sign in
        </Link>
      </CardFooter>
    </Card>
  );
}

export default function ResetPasswordPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-background px-4 py-12">
      <Suspense
        fallback={
          <div className="h-64 w-full max-w-md animate-pulse rounded-2xl bg-slate-100" />
        }
      >
        <ResetPasswordForm />
      </Suspense>
    </main>
  );
}
