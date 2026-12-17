"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Search, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function HeroSection() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/doctors?search=${encodeURIComponent(trimmed)}`);
      return;
    }
    router.push("/doctors");
  };

  return (
    <section className="relative overflow-hidden border-b border-teal-100/80 bg-gradient-to-b from-teal-50/80 via-white to-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-teal-200/30 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white px-3.5 py-1 text-xs font-medium text-teal-800 shadow-xs">
            <ShieldCheck className="size-3.5 text-teal-600" />
            Verified Medical Specialists Across Bangladesh
          </span>

          <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Specialist Care You Can Trust,{" "}
            <span className="text-teal-600">Right When You Need It</span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Compare BMDC-verified doctors by department, location, and
            transparent consultation fees for seamless telehealth and in-clinic
            care.
          </p>

          <form
            onSubmit={handleSearch}
            className="mx-auto mt-8 flex max-w-2xl flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-md sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <Input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by specialty, doctor name, or city (e.g. Cardiology, Dhaka)"
                aria-label="Search specialists by specialty or city"
                className="h-11 border-0 bg-transparent pl-10 text-sm shadow-none focus-visible:ring-0"
              />
            </div>

            <Button type="submit" size="lg" className="h-11 px-6">
              Search Specialists
            </Button>
          </form>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link href="/doctors">
              <Button type="button" size="lg" className="h-11 gap-2 px-6">
                Find a Specialist
                <ArrowRight className="size-4" />
              </Button>
            </Link>
            <Link href="/about">
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="h-11 px-6"
              >
                Learn About SafeCare
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
