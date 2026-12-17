"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { ApiError, wishlistApi } from "@/lib/api";
import type { Doctor } from "@/types/auth";

interface WishlistContextValue {
  savedDoctors: Doctor[];
  isLoading: boolean;
  togglingId: string | null;
  isSaved: (doctorId: string) => boolean;
  toggleWishlist: (doctor: Doctor) => Promise<void>;
  removeFromWishlist: (doctorId: string, doctorName?: string) => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | undefined>(
  undefined
);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user, isLoading: authLoading } = useAuth();
  const [savedDoctors, setSavedDoctors] = useState<Doctor[]>([]);
  const [fetching, setFetching] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const isPatient = Boolean(user && user.role === "patient");

  useEffect(() => {
    if (authLoading || !isPatient) return;

    let active = true;
    const loadWishlist = async () => {
      setFetching(true);
      try {
        const res = await wishlistApi.list();
        if (active) {
          setSavedDoctors(res.doctors);
        }
      } catch {
        // Non-blocking on initial background load
      } finally {
        if (active) {
          setFetching(false);
        }
      }
    };

    void loadWishlist();

    return () => {
      active = false;
    };
  }, [authLoading, isPatient]);

  const visibleDoctors = useMemo(
    () => (isPatient ? savedDoctors : []),
    [isPatient, savedDoctors]
  );
  const isLoading = isPatient && fetching;

  const savedIdSet = useMemo(
    () => new Set(visibleDoctors.map((d) => d.id)),
    [visibleDoctors]
  );

  const isSaved = useCallback(
    (doctorId: string) => savedIdSet.has(doctorId),
    [savedIdSet]
  );

  const removeFromWishlist = useCallback(
    async (doctorId: string, doctorName?: string) => {
      if (!user || user.role !== "patient") return;
      setTogglingId(doctorId);
      try {
        await wishlistApi.remove(doctorId);
        setSavedDoctors((prev) => prev.filter((doc) => doc.id !== doctorId));
        toast.success(
          doctorName
            ? `Removed ${doctorName} from your wishlist.`
            : "Removed specialist from your wishlist."
        );
      } catch (error) {
        toast.error(
          error instanceof ApiError
            ? error.message
            : "Failed to remove specialist from wishlist."
        );
      } finally {
        setTogglingId(null);
      }
    },
    [user]
  );

  const toggleWishlist = useCallback(
    async (doctor: Doctor) => {
      if (!user || user.role !== "patient") return;

      if (savedIdSet.has(doctor.id)) {
        await removeFromWishlist(doctor.id, doctor.name);
        return;
      }

      setTogglingId(doctor.id);
      try {
        const res = await wishlistApi.add(doctor.id);
        const savedDoc = res.doctor ?? doctor;
        setSavedDoctors((prev) =>
          prev.some((d) => d.id === savedDoc.id) ? prev : [savedDoc, ...prev]
        );
        toast.success(`Saved ${doctor.name} to your wishlist.`);
      } catch (error) {
        toast.error(
          error instanceof ApiError
            ? error.message
            : "Failed to save specialist to wishlist."
        );
      } finally {
        setTogglingId(null);
      }
    },
    [removeFromWishlist, savedIdSet, user]
  );

  const value = useMemo<WishlistContextValue>(
    () => ({
      savedDoctors: visibleDoctors,
      isLoading,
      togglingId,
      isSaved,
      toggleWishlist,
      removeFromWishlist,
    }),
    [visibleDoctors, isLoading, togglingId, isSaved, toggleWishlist, removeFromWishlist]
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist(): WishlistContextValue {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
}
