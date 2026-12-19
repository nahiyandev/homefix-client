"use client";

import { useEffect, useState } from "react";
import { DepartmentsSection } from "@/components/home/DepartmentsSection";
import { FeaturedDoctorsSection } from "@/components/home/FeaturedDoctorsSection";
import { HeroSection } from "@/components/home/HeroSection";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { TrustAndFeedbackSection } from "@/components/home/TrustAndFeedbackSection";
import { analyticsApi, ApiError, doctorApi, reviewApi } from "@/lib/api";
import type {
  DepartmentSummary,
  Doctor,
  PublicAnalytics,
  PublicReview,
} from "@/types/auth";

export default function HomePage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [liveDoctors, setLiveDoctors] = useState<Doctor[]>([]);
  const [availableDoctorsNow, setAvailableDoctorsNow] = useState(0);
  const [departments, setDepartments] = useState<DepartmentSummary[]>([]);
  const [stats, setStats] = useState<PublicAnalytics | null>(null);
  const [reviews, setReviews] = useState<PublicReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadHomeData = async () => {
      try {
        const [featuredRes, departmentsRes, analyticsRes, reviewsRes] =
          await Promise.all([
            doctorApi.featured(),
            doctorApi.departments(),
            analyticsApi.public(),
            reviewApi.publicList(),
          ]);

        if (active) {
          setDoctors(featuredRes.doctors);
          setLiveDoctors(
            featuredRes.liveDoctors && featuredRes.liveDoctors.length > 0
              ? featuredRes.liveDoctors
              : featuredRes.liveDoctor
                ? [featuredRes.liveDoctor]
                : []
          );
          setAvailableDoctorsNow(featuredRes.availableDoctorsNow ?? 0);
          setDepartments(departmentsRes.departments);
          setStats(analyticsRes.analytics);
          setReviews(reviewsRes.reviews);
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

    void loadHomeData();

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="flex-1">
      <HeroSection
        liveDoctors={liveDoctors}
        availableDoctorsNow={availableDoctorsNow}
        stats={stats}
        isLoading={isLoading}
      />
      <FeaturedDoctorsSection
        doctors={doctors}
        isLoading={isLoading}
        error={error}
      />
      <DepartmentsSection departments={departments} isLoading={isLoading} />
      <HowItWorksSection />
      <TrustAndFeedbackSection
        stats={stats}
        reviews={reviews}
        isLoading={isLoading}
      />
    </main>
  );
}
