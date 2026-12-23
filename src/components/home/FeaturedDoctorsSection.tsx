"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Stethoscope } from "lucide-react";
import { ProviderCard } from "@/components/Providers/ProviderCard";
import { Button } from "@/components/ui/button";
import type { Provider } from "@/types/auth";

interface FeaturedProvidersSectionProps {
  Providers: Provider[];
  isLoading: boolean;
  error: string | null;
}

export function FeaturedProvidersSection({
  Providers,
  isLoading,
  error,
}: FeaturedProvidersSectionProps) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
      >
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-700">
            <span className="inline-flex size-6 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
              <Stethoscope className="size-3.5" />
            </span>
            Verified Directory
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Featured Medical Specialists
          </h2>
          <div className="h-1 w-14 rounded-full bg-linear-to-r from-teal-600 to-cyan-400" />
          <p className="max-w-2xl text-sm text-slate-600">
            Browse specialists by department, location, and transparent
            consultation fees.
          </p>
        </div>

        <Link href="/Providers" className="shrink-0">
          <Button type="button" variant="outline" className="gap-2">
            View All Specialists
            <ArrowRight className="size-4" />
          </Button>
        </Link>
      </motion.div>

      {isLoading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
            >
              <div className="aspect-4/3 w-full animate-pulse bg-slate-100" />
              <div className="space-y-3 p-5">
                <div className="h-5 w-3/4 animate-pulse rounded bg-slate-200" />
                <div className="h-3.5 w-1/2 animate-pulse rounded bg-slate-100" />
                <div className="h-9 w-full animate-pulse rounded-xl bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="mt-8 rounded-xl border border-rose-200 bg-rose-50/70 p-6 text-center text-sm text-rose-700">
          {error}
        </div>
      ) : Providers.length === 0 ? (
        <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center shadow-xs">
          <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
            <Stethoscope className="size-7" />
          </span>
          <p className="text-base font-semibold text-slate-900">
            No specialists are available yet
          </p>
          <p className="max-w-md text-sm text-slate-600">
            Verified Providers will appear here once they register and are
            approved on HomeFix.
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2.5">
            <Link href="/Providers">
              <Button type="button" className="gap-2">
                Browse All Providers
                <ArrowRight className="size-4" />
              </Button>
            </Link>
            <Link href="/register">
              <Button type="button" variant="outline" className="gap-2">
                Register as a Provider
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Providers.map((Provider, index) => (
            <motion.div
              key={Provider.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.35, delay: index * 0.05 }}
            >
              <ProviderCard Provider={Provider} />
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
}
