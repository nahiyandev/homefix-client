"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Building2,
  Globe,
  Headphones,
  Loader2,
  Mail,
  Phone,
  Plus,
  Save,
  Smartphone,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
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
import { ApiError, adminApi } from "@/lib/api";
import type { AdvisorItem } from "@/types/auth";

export default function AdminSiteSettingsPage() {
  const [officeAddress, setOfficeAddress] = useState("");
  const [officePhone, setOfficePhone] = useState("");
  const [supportPhone, setSupportPhone] = useState("");
  const [officeEmail, setOfficeEmail] = useState("");
  const [bkashNumber, setBkashNumber] = useState("");
  const [nagadNumber, setNagadNumber] = useState("");
  const [rocketNumber, setRocketNumber] = useState("");
  const [xUrl, setXUrl] = useState("");
  const [facebookUrl, setFacebookUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [advisors, setAdvisors] = useState<AdvisorItem[]>([]);
  const [partnerCentersText, setPartnerCentersText] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    const loadSettings = async () => {
      setIsLoading(true);
      try {
        const res = await adminApi.getSettings();
        if (active) {
          setOfficeAddress(res.settings.officeAddress || "");
          setOfficePhone(res.settings.officePhone || "");
          setSupportPhone(res.settings.supportPhone || "");
          setOfficeEmail(res.settings.officeEmail || "");
          setBkashNumber(res.settings.bkashNumber || "");
          setNagadNumber(res.settings.nagadNumber || "");
          setRocketNumber(res.settings.rocketNumber || "");
          setXUrl(res.settings.xUrl || "");
          setFacebookUrl(res.settings.facebookUrl || "");
          setLinkedinUrl(res.settings.linkedinUrl || "");
          setYoutubeUrl(res.settings.youtubeUrl || "");
          setAdvisors(
            Array.isArray(res.settings.advisors) ? res.settings.advisors : []
          );
          setPartnerCentersText(
            Array.isArray(res.settings.partnerCenters)
              ? res.settings.partnerCenters.join("\n")
              : ""
          );
        }
      } catch (error) {
        if (active) {
          toast.error(
            error instanceof ApiError
              ? error.message
              : "Failed to load site settings."
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadSettings();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const cleanedAdvisors: AdvisorItem[] = [];
    for (const row of advisors) {
      const name = row.name.trim();
      const title = row.title.trim();
      const imageUrl = (row.imageUrl || "").trim();
      if (!name && !title && !imageUrl) continue;
      if (!name || !title) {
        toast.error("Each advisor entry must include both name and title.");
        return;
      }
      cleanedAdvisors.push({
        name,
        title,
        ...(imageUrl ? { imageUrl } : {}),
      });
    }

    const cleanedPartners = partnerCentersText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    setSaving(true);
    try {
      const res = await adminApi.updateSettings({
        officeAddress: officeAddress.trim(),
        officePhone: officePhone.trim(),
        supportPhone: supportPhone.trim(),
        officeEmail: officeEmail.trim(),
        bkashNumber: bkashNumber.trim(),
        nagadNumber: nagadNumber.trim(),
        rocketNumber: rocketNumber.trim(),
        xUrl: xUrl.trim(),
        facebookUrl: facebookUrl.trim(),
        linkedinUrl: linkedinUrl.trim(),
        youtubeUrl: youtubeUrl.trim(),
        advisors: cleanedAdvisors,
        partnerCenters: cleanedPartners,
      });
      setOfficeAddress(res.settings.officeAddress || "");
      setOfficePhone(res.settings.officePhone || "");
      setSupportPhone(res.settings.supportPhone || "");
      setOfficeEmail(res.settings.officeEmail || "");
      setBkashNumber(res.settings.bkashNumber || "");
      setNagadNumber(res.settings.nagadNumber || "");
      setRocketNumber(res.settings.rocketNumber || "");
      setXUrl(res.settings.xUrl || "");
      setFacebookUrl(res.settings.facebookUrl || "");
      setLinkedinUrl(res.settings.linkedinUrl || "");
      setYoutubeUrl(res.settings.youtubeUrl || "");
      setAdvisors(
        Array.isArray(res.settings.advisors) ? res.settings.advisors : []
      );
      setPartnerCentersText(
        Array.isArray(res.settings.partnerCenters)
          ? res.settings.partnerCenters.join("\n")
          : ""
      );
      toast.success("Site settings saved successfully.");
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Failed to save site settings."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
          Platform Configuration
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Site Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Configure official HomeFix contact info, mobile banking numbers,
          social links, and optional advisory/partner details. Leave any field
          blank to keep it hidden — HomeFix never invents placeholder details.
        </p>
      </div>

      <Card className="max-w-3xl border-slate-200 bg-white shadow-xs">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-900">
            Office Contact, Payments &amp; Public Information
          </CardTitle>
          <CardDescription>
            Changes apply immediately across invoices, Contact page, About page,
            Checkout, and Footer.
          </CardDescription>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
              <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
              <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
            </div>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-6">
              {/* Contact & Location */}
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="settings-office-address"
                    className="inline-flex items-center gap-1.5"
                  >
                    <Building2 className="size-3.5 text-teal-600" />
                    Office Address (also enables Contact page map)
                  </Label>
                  <Input
                    id="settings-office-address"
                    type="text"
                    placeholder="..."
                    value={officeAddress}
                    onChange={(e) => setOfficeAddress(e.target.value)}
                    disabled={saving}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="settings-office-phone"
                      className="inline-flex items-center gap-1.5"
                    >
                      <Phone className="size-3.5 text-teal-600" />
                      Office Phone
                    </Label>
                    <Input
                      id="settings-office-phone"
                      type="tel"
                      placeholder="..."
                      value={officePhone}
                      onChange={(e) => setOfficePhone(e.target.value)}
                      disabled={saving}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="settings-support-phone"
                      className="inline-flex items-center gap-1.5"
                    >
                      <Headphones className="size-3.5 text-teal-600" />
                      Support Hotline (Contact page)
                    </Label>
                    <Input
                      id="settings-support-phone"
                      type="tel"
                      placeholder="..."
                      value={supportPhone}
                      onChange={(e) => setSupportPhone(e.target.value)}
                      disabled={saving}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="settings-office-email"
                    className="inline-flex items-center gap-1.5"
                  >
                    <Mail className="size-3.5 text-teal-600" />
                    Office Email
                  </Label>
                  <Input
                    id="settings-office-email"
                    type="email"
                    placeholder="..."
                    value={officeEmail}
                    onChange={(e) => setOfficeEmail(e.target.value)}
                    disabled={saving}
                  />
                </div>
              </div>

              {/* Mobile Banking */}
              <div className="space-y-4 border-t border-slate-100 pt-5">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    Mobile Banking Receiving Numbers
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Enter your 11-digit Bangladeshi receiving number
                    (01XXXXXXXXX) for bKash, Nagad, or Rocket. Blank fields
                    display 01XXXXXXXXX until configured.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="settings-bkash-number"
                      className="inline-flex items-center gap-1.5"
                    >
                      <Smartphone className="size-3.5 text-pink-600" />
                      bKash Number
                    </Label>
                    <Input
                      id="settings-bkash-number"
                      type="tel"
                      placeholder="..."
                      value={bkashNumber}
                      onChange={(e) => setBkashNumber(e.target.value)}
                      disabled={saving}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="settings-nagad-number"
                      className="inline-flex items-center gap-1.5"
                    >
                      <Smartphone className="size-3.5 text-orange-600" />
                      Nagad Number
                    </Label>
                    <Input
                      id="settings-nagad-number"
                      type="tel"
                      placeholder="..."
                      value={nagadNumber}
                      onChange={(e) => setNagadNumber(e.target.value)}
                      disabled={saving}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="settings-rocket-number"
                      className="inline-flex items-center gap-1.5"
                    >
                      <Smartphone className="size-3.5 text-purple-600" />
                      Rocket Number
                    </Label>
                    <Input
                      id="settings-rocket-number"
                      type="tel"
                      placeholder="..."
                      value={rocketNumber}
                      onChange={(e) => setRocketNumber(e.target.value)}
                      disabled={saving}
                    />
                  </div>
                </div>
              </div>

              {/* Social Links */}
              <div className="space-y-4 border-t border-slate-100 pt-5">
                <div>
                  <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                    <Globe className="size-4 text-teal-600" />
                    Social Links (Footer)
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Only platforms with a saved https:// URL will show icons in
                    the website footer.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="settings-x-url">X URL</Label>
                    <Input
                      id="settings-x-url"
                      type="url"
                      placeholder="..."
                      value={xUrl}
                      onChange={(e) => setXUrl(e.target.value)}
                      disabled={saving}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="settings-facebook-url">Facebook URL</Label>
                    <Input
                      id="settings-facebook-url"
                      type="url"
                      placeholder="..."
                      value={facebookUrl}
                      onChange={(e) => setFacebookUrl(e.target.value)}
                      disabled={saving}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="settings-linkedin-url">LinkedIn URL</Label>
                    <Input
                      id="settings-linkedin-url"
                      type="url"
                      placeholder="..."
                      value={linkedinUrl}
                      onChange={(e) => setLinkedinUrl(e.target.value)}
                      disabled={saving}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="settings-youtube-url">YouTube URL</Label>
                    <Input
                      id="settings-youtube-url"
                      type="url"
                      placeholder="..."
                      value={youtubeUrl}
                      onChange={(e) => setYoutubeUrl(e.target.value)}
                      disabled={saving}
                    />
                  </div>
                </div>
              </div>

              {/* About Page: Healthcare Advisory Team & Partner Medical Centers */}
              <div className="space-y-4 border-t border-slate-100 pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                      <Users className="size-4 text-teal-600" />
                      Healthcare Advisory Team (About Page, optional)
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      If left empty, the About page displays &ldquo;How We
                      Verify Providers&rdquo; instead.
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={saving}
                    onClick={() =>
                      setAdvisors((prev) => [
                        ...prev,
                        { name: "", title: "", imageUrl: "" },
                      ])
                    }
                    className="gap-1"
                  >
                    <Plus className="size-3.5" />
                    Add Advisor
                  </Button>
                </div>

                {advisors.length > 0 ? (
                  <div className="space-y-3">
                    {advisors.map((advisor, idx) => (
                      <div
                        key={idx}
                        className="grid gap-2 rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:grid-cols-12"
                      >
                        <div className="sm:col-span-4">
                          <Input
                            placeholder="Advisor name"
                            aria-label={`Advisor ${idx + 1} name`}
                            value={advisor.name}
                            onChange={(e) =>
                              setAdvisors((prev) =>
                                prev.map((item, i) =>
                                  i === idx
                                    ? { ...item, name: e.target.value }
                                    : item
                                )
                              )
                            }
                            disabled={saving}
                            className="bg-white"
                          />
                        </div>
                        <div className="sm:col-span-4">
                          <Input
                            placeholder="Title / specialty"
                            aria-label={`Advisor ${idx + 1} title`}
                            value={advisor.title}
                            onChange={(e) =>
                              setAdvisors((prev) =>
                                prev.map((item, i) =>
                                  i === idx
                                    ? { ...item, title: e.target.value }
                                    : item
                                )
                              )
                            }
                            disabled={saving}
                            className="bg-white"
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <Input
                            type="url"
                            placeholder="Photo URL (optional)"
                            aria-label={`Advisor ${idx + 1} photo URL`}
                            value={advisor.imageUrl || ""}
                            onChange={(e) =>
                              setAdvisors((prev) =>
                                prev.map((item, i) =>
                                  i === idx
                                    ? { ...item, imageUrl: e.target.value }
                                    : item
                                )
                              )
                            }
                            disabled={saving}
                            className="bg-white"
                          />
                        </div>
                        <div className="flex justify-end sm:col-span-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label="Remove advisor"
                            disabled={saving}
                            onClick={() =>
                              setAdvisors((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                            className="text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}

                <div className="space-y-1.5 pt-2">
                  <Label htmlFor="settings-partner-centers">
                    Partner Medical Centers (one per line, optional)
                  </Label>
                  <textarea
                    id="settings-partner-centers"
                    rows={3}
                    placeholder="..."
                    value={partnerCentersText}
                    onChange={(e) => setPartnerCentersText(e.target.value)}
                    disabled={saving}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  />
                  <p className="text-[11px] text-slate-500">
                    Leave empty to hide the Partner Medical Centers section on
                    the About page.
                  </p>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  type="submit"
                  size="lg"
                  disabled={saving}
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
                      Save Settings
                    </>
                  )}
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
