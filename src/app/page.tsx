"use client";

import { useEffect, useState } from "react";
import { DepartmentsSection } from "@/components/home/DepartmentsSection";
import { FeaturedProvidersSection } from "@/components/home/FeaturedProvidersSection";
import { HeroSection } from "@/components/home/HeroSection";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { TrustAndFeedbackSection } from "@/components/home/TrustAndFeedbackSection";
import { analyticsApi, ApiError, ProviderApi, reviewApi } from "@/lib/api";
import type {
  DepartmentSummary,
  Provider,
  PublicAnalytics,
  PublicReview,
} from "@/types/auth";

export default function HomePage() {
  const [Providers, setProviders] = useState<Provider[]>([]);
  const [liveProviders, setLiveProviders] = useState<Provider[]>([]);
  const [availableProvidersNow, setAvailableProvidersNow] = useState(0);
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
            ProviderApi.featured(),
            ProviderApi.departments(),
            analyticsApi.public(),
            reviewApi.publicList(),
          ]);

        if (active) {
          setProviders(featuredRes.Providers);
          setLiveProviders(
            featuredRes.liveProviders && featuredRes.liveProviders.length > 0
              ? featuredRes.liveProviders
              : featuredRes.liveProvider
                ? [featuredRes.liveProvider]
                : []
          );
          setAvailableProvidersNow(featuredRes.availableProvidersNow ?? 0);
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
        liveProviders={liveProviders}
        availableProvidersNow={availableProvidersNow}
        stats={stats}
        isLoading={isLoading}
      />
      <FeaturedProvidersSection
        Providers={Providers}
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
