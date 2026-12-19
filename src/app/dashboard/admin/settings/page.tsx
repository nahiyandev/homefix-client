"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Building2, Loader2, Mail, Phone, Save, Smartphone } from "lucide-react";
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

export default function AdminSiteSettingsPage() {
  const [officeAddress, setOfficeAddress] = useState("");
  const [officePhone, setOfficePhone] = useState("");
  const [officeEmail, setOfficeEmail] = useState("");
  const [bkashNumber, setBkashNumber] = useState("");
  const [nagadNumber, setNagadNumber] = useState("");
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
          setOfficeEmail(res.settings.officeEmail || "");
          setBkashNumber(res.settings.bkashNumber || "");
          setNagadNumber(res.settings.nagadNumber || "");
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
    setSaving(true);
    try {
      const res = await adminApi.updateSettings({
        officeAddress: officeAddress.trim(),
        officePhone: officePhone.trim(),
        officeEmail: officeEmail.trim(),
        bkashNumber: bkashNumber.trim(),
        nagadNumber: nagadNumber.trim(),
      });
      setOfficeAddress(res.settings.officeAddress || "");
      setOfficePhone(res.settings.officePhone || "");
      setOfficeEmail(res.settings.officeEmail || "");
      setBkashNumber(res.settings.bkashNumber || "");
      setNagadNumber(res.settings.nagadNumber || "");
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
          Configure official SafeCare office contact details shown on generated
          payment invoices. Any field left blank appears as &ldquo;...&rdquo;.
        </p>
      </div>

      <Card className="max-w-2xl border-slate-200 bg-white shadow-xs">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-900">
            Office Contact Information
          </CardTitle>
          <CardDescription>
            Leave any field empty if not yet available — SafeCare will never
            substitute invented contact details.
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
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
              <div className="space-y-1.5">
                <Label
                  htmlFor="settings-office-address"
                  className="inline-flex items-center gap-1.5"
                >
                  <Building2 className="size-3.5 text-teal-600" />
                  Office Address
                </Label>
                <Input
                  id="settings-office-address"
                  type="text"
                  placeholder="Enter official office address (optional)"
                  value={officeAddress}
                  onChange={(e) => setOfficeAddress(e.target.value)}
                  disabled={saving}
                />
              </div>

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
                  placeholder="Enter official office phone (optional)"
                  value={officePhone}
                  onChange={(e) => setOfficePhone(e.target.value)}
                  disabled={saving}
                />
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
                  placeholder="Enter official office email (optional)"
                  value={officeEmail}
                  onChange={(e) => setOfficeEmail(e.target.value)}
                  disabled={saving}
                />
              </div>

              <div className="space-y-4 border-t border-slate-100 pt-4">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    Mobile Banking Receiving Numbers (Manual TrxID Verification)
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Enter your real 11-digit Bangladeshi receiving number
                    (01XXXXXXXXX). Leave blank to hide that payment option at
                    checkout.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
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
