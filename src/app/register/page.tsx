"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FileText,
  Loader2,
  Stethoscope,
  Upload,
  User,
  UserPlus,
  X,
} from "lucide-react";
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
import { ApiError, ProviderApi, uploadApi } from "@/lib/api";
import type { DepartmentSummary, RegistrationRole } from "@/types/auth";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UPPERCASE_REGEX = /[A-Z]/;
const LOWERCASE_REGEX = /[a-z]/;

interface RegisterErrors {
  name?: string;
  email?: string;
  password?: string;
  profileImage?: string;
  consultationFee?: string;
  experienceYears?: string;
}

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<RegistrationRole>("Customer");
  const [profileImage, setProfileImage] = useState("");
  const [department, setDepartment] = useState("");
  const [consultationFee, setConsultationFee] = useState("");
  const [clinic, setClinic] = useState("");
  const [location, setLocation] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [licenseDocumentUrl, setLicenseDocumentUrl] = useState("");
  const [licenseFileName, setLicenseFileName] = useState("");
  const [licenseMimeType, setLicenseMimeType] = useState("");
  const [uploadingLicense, setUploadingLicense] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [experienceYears, setExperienceYears] = useState("");
  const [availableDepartments, setAvailableDepartments] = useState<
    DepartmentSummary[]
  >([]);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (role !== "operator" || availableDepartments.length > 0) return;
    let active = true;
    const loadDepartments = async () => {
      try {
        const res = await ProviderApi.departments();
        if (active) {
          setAvailableDepartments(res.departments);
        }
      } catch {
        // Optional dropdown suggestions
      }
    };
    void loadDepartments();
    return () => {
      active = false;
    };
  }, [role, availableDepartments.length]);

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
      const isDataImage = /^data:image\/(jpeg|jpg|png|webp|gif);base64,/i.test(
        profileImage.trim()
      );
      if (!isDataImage) {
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
    }

    if (role === "operator") {
      if (consultationFee.trim() !== "") {
        const fee = Number(consultationFee);
        if (!Number.isFinite(fee) || fee <= 0) {
          nextErrors.consultationFee =
            "Consultation fee must be a positive number.";
        }
      }

      if (experienceYears.trim() !== "") {
        const years = Number(experienceYears);
        if (!Number.isFinite(years) || years < 0 || years > 80) {
          nextErrors.experienceYears =
            "Years of experience must be between 0 and 80.";
        }
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleProviderPhotoUpload = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
    ];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Please upload a JPG, PNG, WebP, or GIF image.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Profile photo must be 2MB or smaller.");
      return;
    }

    setUploadingPhoto(true);
    try {
      const res = await uploadApi.uploadOnboardingPhoto(file);
      setProfileImage(res.url);
      if (errors.profileImage) {
        setErrors((prev) => ({ ...prev, profileImage: undefined }));
      }
      toast.success("Provider photo uploaded.");
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Failed to upload Provider photo."
      );
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleLicenseUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "application/pdf",
    ];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Please upload a JPG, PNG, WebP image or PDF document.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("License document must be 2MB or smaller.");
      return;
    }

    setUploadingLicense(true);
    try {
      const res = await uploadApi.uploadLicense(file);
      setLicenseDocumentUrl(res.url);
      setLicenseFileName(file.name);
      setLicenseMimeType(res.mimeType || file.type);
      toast.success("License document uploaded.");
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Failed to upload license document."
      );
    } finally {
      setUploadingLicense(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validate()) {
      return;
    }

    setSubmitting(true);
    try {
      const parsedFee =
        role === "operator" && consultationFee.trim() !== ""
          ? Number(consultationFee)
          : undefined;
      const parsedExp =
        role === "operator" && experienceYears.trim() !== ""
          ? Math.floor(Number(experienceYears))
          : undefined;

      const user = await register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
        ...(profileImage.trim() ? { profileImage: profileImage.trim() } : {}),
        ...(role === "operator" && department.trim()
          ? { department: department.trim() }
          : {}),
        ...(role === "operator" && parsedFee !== undefined
          ? { consultationFee: parsedFee }
          : {}),
        ...(role === "operator" && clinic.trim()
          ? { clinic: clinic.trim() }
          : {}),
        ...(role === "operator" && location.trim()
          ? { location: location.trim() }
          : {}),
        ...(role === "operator" && licenseNumber.trim()
          ? { licenseNumber: licenseNumber.trim() }
          : {}),
        ...(role === "operator" && licenseDocumentUrl.trim()
          ? { licenseDocumentUrl: licenseDocumentUrl.trim() }
          : {}),
        ...(role === "operator" && parsedExp !== undefined
          ? { experienceYears: parsedExp }
          : {}),
      });
      toast.success(`Account created! Welcome to HomeFix, ${user.name}.`);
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
      <Card className={`w-full transition-all ${role === "operator" ? "max-w-xl" : "max-w-md"}`}>
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl font-semibold tracking-tight">
            Create your HomeFix account
          </CardTitle>
          <CardDescription>
            Register as a Customer or Provider/Operator to get started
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
                  aria-checked={role === "Customer"}
                  disabled={submitting}
                  onClick={() => setRole("Customer")}
                  className={`flex flex-col items-center gap-1.5 rounded-lg border p-3 text-sm font-medium transition-colors ${
                    role === "Customer"
                      ? "border-primary bg-primary/5 text-foreground"
                      : "border-border bg-background text-muted-foreground hover:bg-muted/50"
                  }`}
                >
                  <User className="size-4" />
                  <span>Customer</span>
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
                  <span>Provider / Operator</span>
                </button>
              </div>
            </div>

            {role === "operator" ? (
              <div className="space-y-3.5 rounded-xl border border-teal-100 bg-teal-50/40 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-teal-800">
                  <Stethoscope className="size-3.5 text-teal-600" />
                  Provider Details (optional)
                </div>

                {/* Provider Profile Photo Upload */}
                <div className="flex flex-wrap items-center gap-3 rounded-lg border border-teal-100 bg-white p-3">
                  {profileImage ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={profileImage}
                      alt="Provider profile preview"
                      className="size-14 shrink-0 rounded-xl border border-slate-200 object-cover"
                    />
                  ) : (
                    <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-xl border border-dashed border-teal-200 bg-teal-50/70 text-teal-600">
                      <User className="size-6" />
                    </span>
                  )}
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-xs font-semibold text-slate-900">
                      Provider Profile Photo (optional)
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Shown on your specialist profile and admin verification
                      review (JPG, PNG, WebP up to 2MB).
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <label
                        htmlFor="reg-Provider-photo"
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50/70 px-2.5 py-1 text-xs font-semibold text-teal-800 transition-colors hover:bg-teal-100/70 ${
                          uploadingPhoto || submitting
                            ? "pointer-events-none opacity-60"
                            : ""
                        }`}
                      >
                        {uploadingPhoto ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Upload className="size-3.5" />
                        )}
                        {uploadingPhoto
                          ? "Uploading..."
                          : profileImage
                            ? "Change Photo"
                            : "Upload Photo"}
                      </label>
                      <input
                        id="reg-Provider-photo"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={(e) => void handleProviderPhotoUpload(e)}
                        disabled={uploadingPhoto || submitting}
                        className="sr-only"
                      />
                      {profileImage ? (
                        <button
                          type="button"
                          disabled={uploadingPhoto || submitting}
                          onClick={() => setProfileImage("")}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                        >
                          <X className="size-3" />
                          Remove
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="reg-department">Department</Label>
                    <select
                      id="reg-department"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      disabled={submitting}
                      className="flex h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      <option value="">Select department</option>
                      {availableDepartments.map((dept) => (
                        <option key={dept.id} value={dept.name}>
                          {dept.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="reg-fee">Consultation Fee (BDT)</Label>
                    <Input
                      id="reg-fee"
                      type="number"
                      min={1}
                      placeholder="e.g. 800"
                      value={consultationFee}
                      onChange={(e) => {
                        setConsultationFee(e.target.value);
                        if (errors.consultationFee) {
                          setErrors((prev) => ({
                            ...prev,
                            consultationFee: undefined,
                          }));
                        }
                      }}
                      aria-invalid={Boolean(errors.consultationFee)}
                      disabled={submitting}
                    />
                    {errors.consultationFee ? (
                      <p className="text-xs text-destructive">
                        {errors.consultationFee}
                      </p>
                    ) : null}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="reg-clinic">Clinic / Hospital</Label>
                    <Input
                      id="reg-clinic"
                      type="text"
                      placeholder="Clinic or hospital name"
                      value={clinic}
                      onChange={(e) => setClinic(e.target.value)}
                      disabled={submitting}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="reg-location">Location / Address</Label>
                    <Input
                      id="reg-location"
                      type="text"
                      placeholder="City or address"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      disabled={submitting}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="reg-license">BMDC Registration No.</Label>
                    <Input
                      id="reg-license"
                      type="text"
                      placeholder="BMDC-A-XXXXX"
                      value={licenseNumber}
                      onChange={(e) => setLicenseNumber(e.target.value)}
                      disabled={submitting}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="reg-experience">Years of Experience</Label>
                    <Input
                      id="reg-experience"
                      type="number"
                      min={0}
                      max={80}
                      placeholder="e.g. 5"
                      value={experienceYears}
                      onChange={(e) => {
                        setExperienceYears(e.target.value);
                        if (errors.experienceYears) {
                          setErrors((prev) => ({
                            ...prev,
                            experienceYears: undefined,
                          }));
                        }
                      }}
                      aria-invalid={Boolean(errors.experienceYears)}
                      disabled={submitting}
                    />
                    {errors.experienceYears ? (
                      <p className="text-xs text-destructive">
                        {errors.experienceYears}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="space-y-2 border-t border-teal-100 pt-3">
                  <Label htmlFor="reg-license-doc">
                    Medical License Document (Image or PDF, optional)
                  </Label>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <label
                      htmlFor="reg-license-doc"
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-teal-200 bg-white px-3 py-1.5 text-xs font-semibold text-teal-800 transition-colors hover:bg-teal-50 ${
                        uploadingLicense || submitting
                          ? "pointer-events-none opacity-60"
                          : ""
                      }`}
                    >
                      {uploadingLicense ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Upload className="size-3.5" />
                      )}
                      {uploadingLicense
                        ? "Uploading..."
                        : licenseDocumentUrl
                          ? "Replace Document"
                          : "Upload License (Image / PDF)"}
                    </label>
                    <input
                      id="reg-license-doc"
                      type="file"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      onChange={(e) => void handleLicenseUpload(e)}
                      disabled={uploadingLicense || submitting}
                      className="sr-only"
                    />
                    {licenseDocumentUrl ? (
                      <button
                        type="button"
                        disabled={uploadingLicense || submitting}
                        onClick={() => {
                          setLicenseDocumentUrl("");
                          setLicenseFileName("");
                          setLicenseMimeType("");
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                      >
                        <X className="size-3.5" />
                        Remove
                      </button>
                    ) : null}
                  </div>

                  {licenseDocumentUrl ? (
                    <div className="flex items-center gap-3 rounded-lg border border-teal-200 bg-white p-2.5 text-xs text-slate-700">
                      {licenseMimeType === "application/pdf" ||
                      licenseDocumentUrl.startsWith("data:application/pdf") ? (
                        <FileText className="size-6 shrink-0 text-teal-600" />
                      ) : (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={licenseDocumentUrl}
                          alt="Uploaded license preview"
                          className="size-12 shrink-0 rounded border border-slate-200 object-cover"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-900">
                          {licenseFileName || "License document attached"}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Visible only to HomeFix admins for credential
                          verification.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-500">
                      JPG, PNG, WebP or PDF up to 2MB. Shared privately with
                      HomeFix admins during verification.
                    </p>
                  )}
                </div>
              </div>
            ) : null}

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
            <div className="grow border-t border-border" />
            <span className="mx-3 shrink-0 text-xs uppercase text-muted-foreground">
              or
            </span>
            <div className="grow border-t border-border" />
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
