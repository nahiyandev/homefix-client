"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  BadgeCheck,
  Camera,
  Loader2,
  Save,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { ProviderAvatar } from "@/components/Providers/ProviderAvatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { ApiError, ProviderApi, uploadApi, userApi } from "@/lib/api";
import type { CategorySummary } from "@/types/auth";

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

function ProfileEditor() {
  const { user, updateUser } = useAuth();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState(() => user?.name || "");
  const [phone, setPhone] = useState(() => user?.phone || "");
  const [bio, setBio] = useState(() => user?.bio || "");
  const [profileImage, setProfileImage] = useState(
    () => user?.profileImage || ""
  );
  const [localPreview, setLocalPreview] = useState<string | null>(null);

  // Operator-only fields
  const [category, setCategory] = useState(() => user?.category || "");
  const [availableCategories, setAvailableCategories] = useState<
    CategorySummary[]
  >([]);
  const [clinic, setClinic] = useState(() => user?.clinic || "");
  const [consultationFee, setConsultationFee] = useState(() =>
    typeof user?.consultationFee === "number"
      ? String(user.consultationFee)
      : ""
  );
  const [location, setLocation] = useState(() => user?.location || "");
  const [licenseNumber, setLicenseNumber] = useState(
    () => user?.licenseNumber || ""
  );
  const [experienceYears, setExperienceYears] = useState(() =>
    typeof user?.experienceYears === "number"
      ? String(user.experienceYears)
      : ""
  );

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [saving, setSaving] = useState(false);

  const [syncedUserId, setSyncedUserId] = useState(() => user?.id || "");
  if (user && user.id !== syncedUserId) {
    setSyncedUserId(user.id);
    setName(user.name || "");
    setPhone(user.phone || "");
    setBio(user.bio || "");
    setProfileImage(user.profileImage || "");
    setCategory(user.category || "");
    setClinic(user.clinic || "");
    setConsultationFee(
      typeof user.consultationFee === "number"
        ? String(user.consultationFee)
        : ""
    );
    setLocation(user.location || "");
    setLicenseNumber(user.licenseNumber || "");
    setExperienceYears(
      typeof user.experienceYears === "number"
        ? String(user.experienceYears)
        : ""
    );
  }

  useEffect(() => {
    if (user?.role !== "operator") return;
    let active = true;
    const loadCategories = async () => {
      try {
        const res = await ProviderApi.categories();
        if (active) {
          setAvailableCategories(res.categories);
        }
      } catch {
        // Optional suggestions
      }
    };
    void loadCategories();
    return () => {
      active = false;
    };
  }, [user?.role]);

  useEffect(() => {
    return () => {
      if (localPreview) {
        URL.revokeObjectURL(localPreview);
      }
    };
  }, [localPreview]);

  if (!user) {
    return null;
  }

  const isOperator = user.role === "operator";
  const previewSrc = localPreview || profileImage || undefined;

  const handleAvatarFileChange = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file (JPEG, PNG, WebP, or GIF).");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_AVATAR_BYTES) {
      toast.error("Avatar image must be 2 MB or smaller.");
      event.target.value = "";
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setLocalPreview(objectUrl);
    setUploadingAvatar(true);

    try {
      const response = await uploadApi.uploadAvatar(file);
      setProfileImage(response.url);
      setLocalPreview(null);
      URL.revokeObjectURL(objectUrl);
      toast.success("Avatar uploaded! Click Save Changes to apply it.");
    } catch (error) {
      setLocalPreview(null);
      URL.revokeObjectURL(objectUrl);
      const message =
        error instanceof ApiError
          ? error.message
          : "Failed to upload avatar image.";
      toast.error(message);
    } finally {
      setUploadingAvatar(false);
      event.target.value = "";
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim()) {
      toast.error("Name cannot be empty.");
      return;
    }

    let parsedFee: number | undefined;
    if (isOperator && consultationFee.trim() !== "") {
      parsedFee = Number(consultationFee);
      if (!Number.isFinite(parsedFee) || parsedFee <= 0) {
        toast.error("Base service fee must be a positive number.");
        return;
      }
    }

    let parsedExperience: number | "" | undefined;
    if (isOperator) {
      if (experienceYears.trim() === "") {
        parsedExperience = "";
      } else {
        const expNum = Number(experienceYears);
        if (!Number.isFinite(expNum) || expNum < 0 || expNum > 80) {
          toast.error("Years of experience must be between 0 and 80.");
          return;
        }
        parsedExperience = Math.floor(expNum);
      }
    }

    setSaving(true);
    try {
      const response = await userApi.updateProfile({
        name: name.trim(),
        phone: phone.trim(),
        bio: bio.trim(),
        profileImage: profileImage.trim(),
        ...(isOperator
          ? {
              category: category.trim(),
              clinic: clinic.trim(),
              location: location.trim(),
              licenseNumber: licenseNumber.trim(),
              ...(parsedFee !== undefined
                ? { consultationFee: parsedFee }
                : {}),
              ...(parsedExperience !== undefined
                ? { experienceYears: parsedExperience }
                : {}),
            }
          : {}),
      });

      updateUser(response.user);
      toast.success("Profile updated successfully.");
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : "Failed to save profile changes.";
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="flex-1 bg-slate-50/60 py-10">
      <div className="mx-auto max-w-3xl space-y-6 px-4 sm:px-6 lg:px-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Account Settings
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            My Profile
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage your personal information, avatar photo, and account details.
          </p>
        </div>

        {/* Account summary card */}
        <Card className="border-slate-200 bg-white shadow-xs">
          <CardContent className="flex flex-col gap-5 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <ProviderAvatar
                  name={name || user.name}
                  src={previewSrc}
                  size="xl"
                />
                {uploadingAvatar ? (
                  <div className="absolute inset-0 flex items-center justify-center rounded-full bg-slate-900/50 text-white">
                    <Loader2 className="size-5 animate-spin" />
                  </div>
                ) : null}
              </div>

              <div className="space-y-1">
                <h2 className="text-lg font-semibold text-slate-900">
                  {user.name}
                </h2>
                <p className="text-sm text-slate-600">{user.email}</p>
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <span className="inline-flex items-center gap-1 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-xs font-medium capitalize text-teal-800">
                    <ShieldCheck className="size-3.5 text-teal-600" />
                    {user.role === "operator" ? "Provider / Operator" : user.role}
                  </span>

                  {isOperator ? (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                        user.isVerified
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                          : "border-amber-200 bg-amber-50 text-amber-800"
                      }`}
                    >
                      <BadgeCheck className="size-3.5" />
                      {user.isVerified
                        ? "Verified Provider"
                        : "Pending Verification"}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleAvatarFileChange}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                disabled={uploadingAvatar || saving}
                onClick={() => fileInputRef.current?.click()}
                className="gap-2"
              >
                {uploadingAvatar ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Camera className="size-4 text-teal-600" />
                    Upload Photo
                  </>
                )}
              </Button>
              <p className="mt-1.5 text-[11px] text-slate-500">
                JPG, PNG, WebP, or GIF &middot; Max 2 MB
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Edit profile form */}
        <Card className="border-slate-200 bg-white shadow-xs">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900">
              Profile Details
            </CardTitle>
            <CardDescription>
              Update your profile fields below and save to sync across HomeFix.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="profile-name">Full Name</Label>
                  <Input
                    id="profile-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={saving}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="profile-phone">Phone Number</Label>
                  <Input
                    id="profile-phone"
                    type="tel"
                    placeholder="+880 17XX-XXXXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    disabled={saving}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="profile-image-url">Avatar Image URL</Label>
                <Input
                  id="profile-image-url"
                  type="url"
                  placeholder="https://..."
                  value={profileImage}
                  onChange={(e) => setProfileImage(e.target.value)}
                  disabled={saving || uploadingAvatar}
                />
                <p className="text-xs text-slate-500">
                  Filled automatically when you upload a photo above, or paste a
                  direct image URL.
                </p>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="profile-bio">Bio</Label>
                <textarea
                  id="profile-bio"
                  rows={4}
                  placeholder="Write a short bio..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  disabled={saving}
                  className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                />
              </div>

              {isOperator ? (
                <div className="space-y-4 border-t border-slate-100 pt-5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-teal-800">
                    <Wrench className="size-4 text-teal-600" />
                    Service Provider Details
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="profile-category">Service Category</Label>
                      <select
                        id="profile-category"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        disabled={saving}
                        className="flex h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                      >
                        <option value="">Select a service category</option>
                        {availableCategories.map((cat) => (
                          <option key={cat.id} value={cat.name}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="profile-fee">
                        Base Service Fee (Taka)
                      </Label>
                      <Input
                        id="profile-fee"
                        type="number"
                        min={1}
                        placeholder="800"
                        value={consultationFee}
                        onChange={(e) => setConsultationFee(e.target.value)}
                        disabled={saving}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="profile-clinic">
                        Service Area / Workshop
                      </Label>
                      <Input
                        id="profile-clinic"
                        type="text"
                        placeholder="e.g. Dhanmondi, Dhaka"
                        value={clinic}
                        onChange={(e) => setClinic(e.target.value)}
                        disabled={saving}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="profile-location">City / Location</Label>
                      <Input
                        id="profile-location"
                        type="text"
                        placeholder="Dhaka"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        disabled={saving}
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="profile-license">
                        Trade License / NID Number
                      </Label>
                      <Input
                        id="profile-license"
                        type="text"
                        placeholder="Trade license or NID"
                        value={licenseNumber}
                        onChange={(e) => setLicenseNumber(e.target.value)}
                        disabled={saving}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="profile-experience">
                        Years of Experience
                      </Label>
                      <Input
                        id="profile-experience"
                        type="number"
                        min={0}
                        max={80}
                        placeholder="e.g. 5"
                        value={experienceYears}
                        onChange={(e) => setExperienceYears(e.target.value)}
                        disabled={saving}
                      />
                    </div>
                  </div>
                </div>
              ) : null}

              <div className="flex justify-end pt-2">
                <Button
                  type="submit"
                  size="lg"
                  disabled={saving || uploadingAvatar}
                  className="gap-2"
                >
                  {saving ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="size-4" />
                      Save Changes
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfileEditor />
    </ProtectedRoute>
  );
}
