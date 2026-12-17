"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Baby,
  Bone,
  Brain,
  ChevronRight,
  HeartPulse,
  Sparkles,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";

interface DepartmentItem {
  name: string;
  description: string;
  icon: LucideIcon;
}

export const DEPARTMENTS: DepartmentItem[] = [
  {
    name: "Cardiology",
    description: "Heart health, blood pressure, and preventive cardiac care.",
    icon: HeartPulse,
  },
  {
    name: "Neurology",
    description: "Migraine, nerve disorders, and neurological consultations.",
    icon: Brain,
  },
  {
    name: "Pediatrics",
    description: "Infant nutrition, vaccinations, and child healthcare.",
    icon: Baby,
  },
  {
    name: "Dermatology",
    description: "Clinical skin, allergy, and hair health specialists.",
    icon: Sparkles,
  },
  {
    name: "Orthopedics",
    description: "Joint, bone, spine, and sports injury rehabilitation.",
    icon: Bone,
  },
  {
    name: "General Medicine",
    description: "Primary care, diabetes, fever, and routine checkups.",
    icon: Stethoscope,
  },
];

export function DepartmentsSection() {
  return (
    <section
      id="departments"
      className="border-y border-slate-200/80 bg-teal-50/40"
    >
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Specialties
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Browse by Department
          </h2>
          <p className="text-sm text-slate-600">
            Select a medical department to filter verified specialists ready to
            help.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DEPARTMENTS.map((dept, index) => {
            const Icon = dept.icon;
            return (
              <motion.div
                key={dept.name}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ duration: 0.3, delay: index * 0.04 }}
              >
                <Link
                  href={`/doctors?department=${encodeURIComponent(dept.name)}`}
                  className="group flex h-full items-start gap-4 rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md"
                >
                  <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 transition-colors group-hover:bg-teal-600 group-hover:text-white">
                    <Icon className="size-5" />
                  </span>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-semibold text-slate-900 group-hover:text-teal-700">
                        {dept.name}
                      </h3>
                      <ChevronRight className="size-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-teal-600" />
                    </div>
                    <p className="text-sm leading-relaxed text-slate-600">
                      {dept.description}
                    </p>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
