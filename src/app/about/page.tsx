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
  Stethoscope,
  Users,
} from "lucide-react";
import { ProviderAvatar } from "@/components/Providers/ProviderAvatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { settingsApi } from "@/lib/api";
import type { PublicSiteSettings } from "@/types/auth";

const CLINICAL_STANDARDS = [
  {
    title: "Provider Verification",
    description:
      "Every Provider account submits BMDC registration credentials and undergoes manual administrator review before appearing in the public specialist directory.",
    icon: BadgeCheck,
  },
  {
    title: "Data Privacy & Access Control",
    description:
      "Role-based JWT authentication keeps Customer bookings, medical history, consultation notes, and prescriptions restricted strictly to authorized participants.",
    icon: Lock,
  },
  {
    title: "Secure Payment Processing",
    description:
      "Upfront consultation fees are processed through Stripe card checkout and mobile banking (bKash, Nagad, and Rocket) with downloadable PDF invoices.",
    icon: CreditCard,
  },
  {
    title: "Qualified Specialists",
    description:
      "Transparent profiles highlight each specialist's medical department, practice location, consultation mode, experience, and verified Customer feedback.",
    icon: Stethoscope,
  },
];

const VERIFICATION_STEPS = [
  {
    step: "Step 1",
    title: "BMDC Registration Submission",
    description:
      "Providers provide their BMDC registration number, specialty details, and optional medical license document during registration.",
    icon: FileBadge,
  },
  {
    step: "Step 2",
    title: "Administrator Credential Review",
    description:
      "HomeFix administrators privately review each application and attached license document inside the verification queue before granting approval.",
    icon: ClipboardCheck,
  },
  {
    step: "Step 3",
    title: "Verified Badge & Active Listing",
    description:
      "Once approved, the specialist receives a Verified badge, appears in the public directory, and can publish real-time consultation slots.",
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
            Making Verified Specialist Care Accessible and Transparent
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600">
            HomeFix is a telehealth and specialist care booking platform built
            to remove uncertainty from finding qualified medical professionals
            in Bangladesh. Instead of relying on scattered phone directories or
            outdated clinic schedules, families can discover verified Providers,
            compare upfront consultation fees, and book slots from one trusted
            hub.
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
              Our mission is to bridge the gap between Customers and specialist
              clinicians through clear profiles, honest pricing, and dependable
              digital coordination. Every specialist in the public directory is
              reviewed and approved by platform administrators before accepting
              bookings.
            </p>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              From online consultations to in-clinic visits, HomeFix focuses on
              clarity, dependable scheduling, and Customer safety at every
              touchpoint.
            </p>
          </div>

          <div className="space-y-3 rounded-2xl border border-teal-200 bg-linear-to-br from-teal-50/70 via-white to-white p-6 shadow-xs sm:p-7">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700">
              <Compass className="size-4" />
              Our Vision
            </div>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              Our vision is a healthcare booking experience where every Customer
              can effortlessly discover verified specialist Providers by
              department and location, reserve real-time Booking slots
              without double-booking confusion, and complete secure payments
              with full transparency.
            </p>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              By uniting structured consultation workflows, digital
              prescriptions, and downloadable visit records, HomeFix aims to
              make specialist care coordination simple for both Customers and
              Providers.
            </p>
          </div>
        </div>

        {/* Clinical Standards */}
        <div className="space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              Quality &amp; Safety
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              Our Clinical Standards
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
              HomeFix enforces practical verification, privacy, and payment
              safeguards across every stage of the consultation lifecycle.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {CLINICAL_STANDARDS.map((item) => {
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

        {/* Healthcare Advisory Team (if real entries exist) OR How We Verify Providers */}
        {advisors.length > 0 ? (
          <div className="space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                Medical Guidance
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                Healthcare Advisory Team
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
                Every specialist listed on HomeFix completes a transparent
                admin-led verification process before Customers can book slots.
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

        {/* Partner Medical Centers — shown ONLY when real partners are configured */}
        {partnerCenters.length > 0 ? (
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                Care Network
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                Partner Medical Centers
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
                  Customers &amp; Families
                </h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  Search verified specialists by department, location, and
                  consultation fee, book available slots, and access
                  downloadable invoices and consultation notes.
                </p>
              </CardContent>
            </Card>

            <Card className="border-slate-200 bg-white">
              <CardContent className="space-y-3 pt-6">
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <Stethoscope className="size-5" />
                </span>
                <h3 className="text-base font-semibold text-slate-900">
                  Providers &amp; Specialists
                </h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  Publish structured consultation slots, track attendance and
                  consultation status, share Google Meet links for online
                  visits, and issue digital prescriptions.
                </p>
              </CardContent>
            </Card>

            <Card className="border-slate-200 bg-white">
              <CardContent className="space-y-3 pt-6">
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <Building2 className="size-5" />
                </span>
                <h3 className="text-base font-semibold text-slate-900">
                  Clinics &amp; Care Teams
                </h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  Streamline specialist visibility across departments and build
                  Customer confidence through verified operator profiles and
                  consistent service standards.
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
              Ready to find the right specialist?
            </h2>
            <p className="text-sm text-teal-50">
              Browse verified Providers across active medical departments today.
            </p>
          </div>

          <Link href="/Providers">
            <Button
              type="button"
              variant="secondary"
              size="lg"
              className="gap-2 bg-white text-teal-800 hover:bg-teal-50"
            >
              Browse Specialists
              <ArrowRight className="size-4" />
            </Button>
          </Link>
        </div>
      </section>
    </main>
  );
}
