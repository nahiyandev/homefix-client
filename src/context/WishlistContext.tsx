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
import type { Provider } from "@/types/auth";

interface WishlistContextValue {
  savedProviders: Provider[];
  isLoading: boolean;
  togglingId: string | null;
  isSaved: (ProviderId: string) => boolean;
  toggleWishlist: (Provider: Provider) => Promise<void>;
  removeFromWishlist: (ProviderId: string, ProviderName?: string) => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | undefined>(
  undefined
);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user, isLoading: authLoading } = useAuth();
  const [savedProviders, setSavedProviders] = useState<Provider[]>([]);
  const [fetching, setFetching] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const isCustomer = Boolean(user && user.role === "Customer");

  useEffect(() => {
    if (authLoading || !isCustomer) return;

    let active = true;
    const loadWishlist = async () => {
      setFetching(true);
      try {
        const res = await wishlistApi.list();
        if (active) {
          setSavedProviders(res.Providers);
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
  }, [authLoading, isCustomer]);

  const visibleProviders = useMemo(
    () => (isCustomer ? savedProviders : []),
    [isCustomer, savedProviders]
  );
  const isLoading = isCustomer && fetching;

  const savedIdSet = useMemo(
    () => new Set(visibleProviders.map((d) => d.id)),
    [visibleProviders]
  );

  const isSaved = useCallback(
    (ProviderId: string) => savedIdSet.has(ProviderId),
    [savedIdSet]
  );

  const removeFromWishlist = useCallback(
    async (ProviderId: string, ProviderName?: string) => {
      if (!user || user.role !== "Customer") return;
      setTogglingId(ProviderId);
      try {
        await wishlistApi.remove(ProviderId);
        setSavedProviders((prev) => prev.filter((doc) => doc.id !== ProviderId));
        toast.success(
          ProviderName
            ? `Removed ${ProviderName} from your wishlist.`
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
    async (Provider: Provider) => {
      if (!user || user.role !== "Customer") return;

      if (savedIdSet.has(Provider.id)) {
        await removeFromWishlist(Provider.id, Provider.name);
        return;
      }

      setTogglingId(Provider.id);
      try {
        const res = await wishlistApi.add(Provider.id);
        const savedDoc = res.Provider ?? Provider;
        setSavedProviders((prev) =>
          prev.some((d) => d.id === savedDoc.id) ? prev : [savedDoc, ...prev]
        );
        toast.success(`Saved ${Provider.name} to your wishlist.`);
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
      savedProviders: visibleProviders,
      isLoading,
      togglingId,
      isSaved,
      toggleWishlist,
      removeFromWishlist,
    }),
    [visibleProviders, isLoading, togglingId, isSaved, toggleWishlist, removeFromWishlist]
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
