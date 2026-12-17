import Link from "next/link";
import {
  ArrowRight,
  Building2,
  HeartHandshake,
  ShieldCheck,
  Stethoscope,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function AboutPage() {
  return (
    <main className="flex-1 bg-slate-50/50">
      <section className="border-b border-teal-100 bg-gradient-to-b from-teal-50/70 to-white">
        <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            About SafeCare
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Making Verified Specialist Care Accessible and Transparent
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600">
            SafeCare is a telehealth and specialist care booking platform built
            to remove uncertainty from finding qualified medical professionals
            in Bangladesh. Instead of relying on scattered phone directories or
            outdated clinic schedules, families can discover verified doctors,
            compare upfront consultation fees, and prepare for care from one
            trusted hub.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700">
            <HeartHandshake className="size-4" />
            Our Mission
          </div>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
            Our mission is to bridge the gap between patients and specialist
            clinicians through clear credentials, honest pricing, and dependable
            digital coordination. Every specialist listed in the public
            directory goes through license verification so patients know exactly
            who they are consulting before booking.
          </p>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
            Whether a family in Dhaka needs a follow-up with a cardiologist or a
            parent in Chattogram is searching for a pediatrician, SafeCare
            focuses on speed, clarity, and patient safety at every touchpoint.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Who SafeCare Serves
          </h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            <Card className="border-slate-200 bg-white">
              <CardContent className="space-y-3 pt-6">
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <Users className="size-5" />
                </span>
                <h3 className="text-base font-semibold text-slate-900">
                  Patients &amp; Families
                </h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  Search verified specialists by department, location, and
                  consultation fee, read doctor biographies, and manage your
                  care profile in one place.
                </p>
              </CardContent>
            </Card>

            <Card className="border-slate-200 bg-white">
              <CardContent className="space-y-3 pt-6">
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <Stethoscope className="size-5" />
                </span>
                <h3 className="text-base font-semibold text-slate-900">
                  Doctors &amp; Specialists
                </h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  Present verified medical credentials, practice locations, and
                  clear consultation fees so patients arrive informed and
                  prepared.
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
                  patient confidence through verified operator profiles and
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
              Browse verified doctors across active medical departments today.
            </p>
          </div>

          <Link href="/doctors">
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
