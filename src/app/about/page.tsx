"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  ClipboardCheck,
  Compass,
  CreditCard,
  FileBadge,
  HeartHandshake,
  Lock,
  ShieldCheck,
  Users,
  Wrench,
} from "lucide-react";
import { ProviderAvatar } from "@/components/Providers/ProviderAvatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { settingsApi } from "@/lib/api";
import type { PublicSiteSettings } from "@/types/auth";

const SERVICE_STANDARDS = [
  {
    title: "Provider Verification",
    description:
      "Every provider account submits identity and trade credentials and undergoes manual administrator review before appearing in the public service directory.",
    icon: BadgeCheck,
  },
  {
    title: "Data Privacy & Access Control",
    description:
      "Role-based JWT authentication keeps customer bookings, service notes, and documents restricted strictly to authorized participants.",
    icon: Lock,
  },
  {
    title: "Secure Payment Processing",
    description:
      "Upfront service fees and package prices are processed through Stripe card checkout and mobile banking (bKash, Nagad, and Rocket) with downloadable PDF invoices.",
    icon: CreditCard,
  },
  {
    title: "Skilled Service Providers",
    description:
      "Transparent profiles highlight each provider's service category, service area, service packages, experience, and verified customer ratings.",
    icon: Wrench,
  },
];

const VERIFICATION_STEPS = [
  {
    step: "Step 1",
    title: "Credential & Trade Submission",
    description:
      "Providers submit their trade ID or license number, service category details, and optional verification documents during registration.",
    icon: FileBadge,
  },
  {
    step: "Step 2",
    title: "Administrator Review",
    description:
      "HomeFix administrators privately review each application and attached document inside the verification queue before granting approval.",
    icon: ClipboardCheck,
  },
  {
    step: "Step 3",
    title: "Verified Badge & Active Listing",
    description:
      "Once approved, the provider receives a Verified badge, appears in the public directory, and can publish real-time service slots and packages.",
    icon: ShieldCheck,
  },
];

export default function AboutPage() {
  const [settings, setSettings] = useState<PublicSiteSettings>({});

  useEffect(() => {
    let active = true;
    const loadSettings = async () => {
      try {
        const res = await settingsApi.public();
        if (active && res.settings) {
          setSettings(res.settings);
        }
      } catch {
        // Public settings remain optional on About page
      }
    };
    void loadSettings();
    return () => {
      active = false;
    };
  }, []);

  const advisors = Array.isArray(settings.advisors)
    ? settings.advisors.filter((a) => a.name?.trim() && a.title?.trim())
    : [];
  const partnerCenters = Array.isArray(settings.partnerCenters)
    ? settings.partnerCenters.map((p) => p.trim()).filter(Boolean)
    : [];

  return (
    <main className="flex-1 bg-slate-50/50">
      <section className="border-b border-teal-100 bg-linear-to-b from-teal-50/70 to-white">
        <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            About HomeFix
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Making Trusted Home Services Accessible and Transparent
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600">
            HomeFix is a home service booking platform built to remove
            uncertainty from finding reliable technicians and professionals in
            Bangladesh. Instead of relying on scattered phone numbers or
            unclear estimates, households can discover verified providers for
            Cleaning, Electrical, Plumbing, AC Repair, and Painting, compare
            upfront service packages, and book slots from one trusted hub.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        {/* Mission & Vision */}
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700">
              <HeartHandshake className="size-4" />
              Our Mission
            </div>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              Our mission is to connect homeowners with vetted home service
              providers through clear profiles, honest package pricing, and
              dependable scheduling. Every provider in the public directory is
              reviewed and approved by platform administrators before accepting
              bookings.
            </p>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              From quick repairs to full home maintenance, HomeFix focuses on
              clarity, punctual scheduling, and customer peace of mind at every
              step.
            </p>
          </div>

          <div className="space-y-3 rounded-2xl border border-teal-200 bg-linear-to-br from-teal-50/70 via-white to-white p-6 shadow-xs sm:p-7">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700">
              <Compass className="size-4" />
              Our Vision
            </div>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              Our vision is a home maintenance experience where every customer
              can effortlessly discover verified providers by service category
              and location, reserve real-time booking slots without
              double-booking confusion, and complete secure payments with full
              transparency.
            </p>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              By uniting structured service workflows, clear service packages,
              and downloadable booking summaries, HomeFix makes home repair
              coordination simple for both customers and providers.
            </p>
          </div>
        </div>

        {/* Service Standards */}
        <div className="space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              Quality &amp; Safety
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              Our Service Standards
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
              HomeFix enforces practical verification, privacy, and payment
              safeguards across every stage of the booking lifecycle.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {SERVICE_STANDARDS.map((item) => {
              const Icon = item.icon;
              return (
                <Card
                  key={item.title}
                  className="border-slate-200 bg-white shadow-xs"
                >
                  <CardContent className="space-y-3 pt-6">
                    <span className="inline-flex size-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                      <Icon className="size-5" />
                    </span>
                    <h3 className="text-base font-semibold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Advisory Team (if real entries exist) OR How We Verify Providers */}
        {advisors.length > 0 ? (
          <div className="space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                Leadership
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                Operations Advisory Team
              </h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3">
              {advisors.map((advisor, idx) => (
                <Card
                  key={`${advisor.name}-${idx}`}
                  className="border-slate-200 bg-white shadow-xs"
                >
                  <CardContent className="flex flex-col items-center gap-3 pt-6 text-center">
                    <ProviderAvatar
                      name={advisor.name}
                      src={advisor.imageUrl}
                      size="lg"
                    />
                    <div>
                      <h3 className="text-base font-semibold text-slate-900">
                        {advisor.name}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-teal-700">
                        {advisor.title}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                Credential Integrity
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                How We Verify Providers
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
                Every provider listed on HomeFix completes a transparent
                admin-led verification process before customers can book slots.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {VERIFICATION_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <Card
                    key={item.step}
                    className="border-slate-200 bg-white shadow-xs"
                  >
                    <CardContent className="space-y-3 pt-6">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex size-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                          <Icon className="size-5" />
                        </span>
                        <span className="rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-800">
                          {item.step}
                        </span>
                      </div>
                      <h3 className="text-base font-semibold text-slate-900">
                        {item.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-slate-600">
                        {item.description}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* Partner Service Centers — shown ONLY when real partners are configured */}
        {partnerCenters.length > 0 ? (
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                Service Network
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                Partner Service Centers
              </h2>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
              {partnerCenters.map((center, idx) => (
                <div
                  key={`${center}-${idx}`}
                  className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5 shadow-xs"
                >
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                    <Building2 className="size-4" />
                  </span>
                  <span className="text-sm font-semibold text-slate-900">
                    {center}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* Who HomeFix Serves */}
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Who HomeFix Serves
          </h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            <Card className="border-slate-200 bg-white">
              <CardContent className="space-y-3 pt-6">
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <Users className="size-5" />
                </span>
                <h3 className="text-base font-semibold text-slate-900">
                  Homeowners &amp; Families
                </h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  Search verified providers by service category, location, and
                  package price, book available slots, and access downloadable
                  invoices and service summaries.
                </p>
              </CardContent>
            </Card>

            <Card className="border-slate-200 bg-white">
              <CardContent className="space-y-3 pt-6">
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <Wrench className="size-5" />
                </span>
                <h3 className="text-base font-semibold text-slate-900">
                  Service Providers
                </h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  Publish structured time slots, create transparent service
                  packages, track booking progress, and grow your reputation
                  through verified customer reviews.
                </p>
              </CardContent>
            </Card>

            <Card className="border-slate-200 bg-white">
              <CardContent className="space-y-3 pt-6">
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <Building2 className="size-5" />
                </span>
                <h3 className="text-base font-semibold text-slate-900">
                  Service Teams &amp; Agencies
                </h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  Streamline technician visibility across service categories and
                  build customer confidence through verified provider profiles
                  and consistent service standards.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-teal-200 bg-teal-600 p-6 text-white sm:flex-row sm:items-center sm:p-8">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal-100">
              <ShieldCheck className="size-4" />
              Verified Directory
            </div>
            <h2 className="text-xl font-bold">
              Ready to find the right home service provider?
            </h2>
            <p className="text-sm text-teal-50">
              Browse verified providers across active service categories today.
            </p>
          </div>

          <Link href="/providers">
            <Button
              type="button"
              variant="secondary"
              size="lg"
              className="gap-2 bg-white text-teal-800 hover:bg-teal-50"
            >
              Browse Providers
              <ArrowRight className="size-4" />
            </Button>
          </Link>
        </div>
      </section>
    </main>
  );
}
