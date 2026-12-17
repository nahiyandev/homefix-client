"use client";

import { useEffect, useState } from "react";
import { DepartmentsSection } from "@/components/home/DepartmentsSection";
import { FeaturedDoctorsSection } from "@/components/home/FeaturedDoctorsSection";
import { HeroSection } from "@/components/home/HeroSection";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { TrustAndFeedbackSection } from "@/components/home/TrustAndFeedbackSection";
import { ApiError, doctorApi } from "@/lib/api";
import type { Doctor, PlatformStats } from "@/types/auth";

export default function HomePage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadFeatured = async () => {
      try {
        const data = await doctorApi.featured();
        if (active) {
          setDoctors(data.doctors);
          setStats(data.stats);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof ApiError
              ? err.message
              : "Could not load featured specialists right now."
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadFeatured();

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="flex-1">
      <HeroSection />
      <FeaturedDoctorsSection
        doctors={doctors}
        isLoading={isLoading}
        error={error}
      />
      <DepartmentsSection />
      <HowItWorksSection />
      <TrustAndFeedbackSection stats={stats} isLoading={isLoading} />
    </main>
  );
}
