"use client";

import { motion } from "framer-motion";
import {
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Search,
  type LucideIcon,
} from "lucide-react";

interface StepItem {
  number: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

const STEPS: StepItem[] = [
  {
    number: "01",
    title: "Find Provider",
    description:
      "Search verified providers by service category, city, price range, and customer rating.",
    icon: Search,
  },
  {
    number: "02",
    title: "Pick Slot",
    description:
      "Choose a convenient on-site booking window that fits your day.",
    icon: CalendarDays,
  },
  {
    number: "03",
    title: "Instant Payment",
    description:
      "Confirm your booking securely with transparent fees and digital receipts.",
    icon: CreditCard,
  },
  {
    number: "04",
    title: "Get Service Done",
    description:
      "Meet your provider on schedule, get the job completed, and leave a verified rating.",
    icon: CheckCircle2,
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
    >
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.4 }}
        className="mx-auto max-w-2xl text-center"
      >
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
          Simple Booking Process
        </p>
        <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          How HomeFix Works
        </h2>
        <div className="mx-auto mt-2.5 h-1 w-14 rounded-full bg-linear-to-r from-teal-600 to-cyan-400" />
        <p className="mt-2.5 text-sm text-slate-600">
          Four clear steps from finding the right Provider to completing your
          service booking.
        </p>
      </motion.div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, index) => {
          const Icon = step.icon;
          return (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{ duration: 0.3, delay: index * 0.06 }}
              className="relative rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-teal-600 text-white shadow-xs">
                  <Icon className="size-5" />
                </span>
                <span className="text-xs font-bold tracking-widest text-teal-700/70">
                  STEP {step.number}
                </span>
              </div>

              <h3 className="mt-5 text-base font-semibold text-slate-900">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {step.description}
              </p>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
