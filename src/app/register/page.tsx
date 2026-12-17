"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Stethoscope, User, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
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
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api";
import type { RegistrationRole } from "@/types/auth";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UPPERCASE_REGEX = /[A-Z]/;
const LOWERCASE_REGEX = /[a-z]/;

interface RegisterErrors {
  name?: string;
  email?: string;
  password?: string;
  profileImage?: string;
}

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<RegistrationRole>("patient");
  const [profileImage, setProfileImage] = useState("");
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const validate = (): boolean => {
    const nextErrors: RegisterErrors = {};

    if (!name.trim()) {
      nextErrors.name = "Full name is required.";
    }

    if (!email.trim()) {
      nextErrors.email = "Email is required.";
    } else if (!EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters long.";
    } else if (!UPPERCASE_REGEX.test(password)) {
      nextErrors.password =
        "Password must include at least one uppercase letter.";
    } else if (!LOWERCASE_REGEX.test(password)) {
      nextErrors.password =
        "Password must include at least one lowercase letter.";
    }

    if (profileImage.trim()) {
      try {
        const parsed = new URL(profileImage.trim());
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          nextErrors.profileImage =
            "Profile image must be a valid http or https URL.";
        }
      } catch {
        nextErrors.profileImage = "Please enter a valid URL.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validate()) {
      return;
    }

    setSubmitting(true);
    try {
      const user = await register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
        ...(profileImage.trim() ? { profileImage: profileImage.trim() } : {}),
      });
      toast.success(`Account created! Welcome to SafeCare, ${user.name}.`);
      router.push("/");
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : "Unable to create account. Please try again.";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex flex-1 items-center justify-center bg-background px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl font-semibold tracking-tight">
            Create your SafeCare account
          </CardTitle>
          <CardDescription>
            Register as a Patient or Doctor/Operator to get started
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                type="text"
                autoComplete="name"
                placeholder="Jane Doe"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) {
                    setErrors((prev) => ({ ...prev, name: undefined }));
                  }
                }}
                aria-invalid={Boolean(errors.name)}
                disabled={submitting}
              />
              {errors.name ? (
                <p className="text-xs text-destructive">{errors.name}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) {
                    setErrors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
                aria-invalid={Boolean(errors.email)}
                disabled={submitting}
              />
              {errors.email ? (
                <p className="text-xs text-destructive">{errors.email}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                placeholder="Min 6 chars, 1 uppercase, 1 lowercase"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) {
                    setErrors((prev) => ({ ...prev, password: undefined }));
                  }
                }}
                aria-invalid={Boolean(errors.password)}
                disabled={submitting}
              />
              {errors.password ? (
                <p className="text-xs text-destructive">{errors.password}</p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  At least 6 characters with 1 uppercase and 1 lowercase letter.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Account Role</Label>
              <div
                role="radiogroup"
                aria-label="Account Role"
                className="grid grid-cols-2 gap-3"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={role === "patient"}
                  disabled={submitting}
                  onClick={() => setRole("patient")}
                  className={`flex flex-col items-center gap-1.5 rounded-lg border p-3 text-sm font-medium transition-colors ${
                    role === "patient"
                      ? "border-primary bg-primary/5 text-foreground"
                      : "border-border bg-background text-muted-foreground hover:bg-muted/50"
                  }`}
                >
                  <User className="size-4" />
                  <span>Patient</span>
                </button>

                <button
                  type="button"
                  role="radio"
                  aria-checked={role === "operator"}
                  disabled={submitting}
                  onClick={() => setRole("operator")}
                  className={`flex flex-col items-center gap-1.5 rounded-lg border p-3 text-sm font-medium transition-colors ${
                    role === "operator"
                      ? "border-primary bg-primary/5 text-foreground"
                      : "border-border bg-background text-muted-foreground hover:bg-muted/50"
                  }`}
                >
                  <Stethoscope className="size-4" />
                  <span>Doctor / Operator</span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="profileImage">
                Profile Image URL{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </Label>
              <Input
                id="profileImage"
                type="url"
                placeholder="https://example.com/avatar.jpg"
                value={profileImage}
                onChange={(e) => {
                  setProfileImage(e.target.value);
                  if (errors.profileImage) {
                    setErrors((prev) => ({
                      ...prev,
                      profileImage: undefined,
                    }));
                  }
                }}
                aria-invalid={Boolean(errors.profileImage)}
                disabled={submitting}
              />
              {errors.profileImage ? (
                <p className="text-xs text-destructive">
                  {errors.profileImage}
                </p>
              ) : null}
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  <UserPlus className="size-4" />
                  Create account
                </>
              )}
            </Button>
          </form>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-border" />
            <span className="mx-3 shrink-0 text-xs uppercase text-muted-foreground">
              or
            </span>
            <div className="flex-grow border-t border-border" />
          </div>

          <GoogleSignInButton mode="register" disabled={submitting} />
        </CardContent>

        <CardFooter className="justify-center text-sm text-muted-foreground">
          <span>
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
            >
              Sign in
            </Link>
          </span>
        </CardFooter>
      </Card>
    </main>
  );
}
