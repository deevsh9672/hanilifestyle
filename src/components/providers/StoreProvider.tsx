"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export interface AuthUserSummary {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  role: "CUSTOMER" | "OWNER" | "STAFF";
}

interface ToastItem {
  id: string;
  type: "success" | "error" | "info";
  message: string;
}

interface StoreContextValue {
  user: AuthUserSummary | null;
  authLoading: boolean;
  cartCount: number;
  wishlistIds: string[];
  refreshAuth: () => Promise<void>;
  refreshCartCount: () => Promise<void>;
  refreshWishlist: () => Promise<void>;
  toggleWishlist: (productId: string) => Promise<boolean>;
  addToCart: (input: {
    productId: string;
    variantSku: string;
    quantity?: number;
  }) => Promise<boolean>;
  toast: (message: string, type?: ToastItem["type"]) => void;
  setCartCount: (count: number) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUserSummary | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cartCount, setCartCount] = useState(0);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const toast = useCallback((message: string, type: ToastItem["type"] = "success") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user ?? null);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const refreshCartCount = useCallback(async () => {
    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setCartCount(data.summary?.itemCount ?? 0);
      }
    } catch {
      // ignore on cold/static load
    }
  }, []);

  const refreshWishlist = useCallback(async () => {
    try {
      const res = await fetch("/api/wishlist", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setWishlistIds(Array.isArray(data.productIds) ? data.productIds : []);
      } else if (res.status === 401) {
        setWishlistIds([]);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    refreshAuth();
    refreshCartCount();
  }, [refreshAuth, refreshCartCount]);

  useEffect(() => {
    if (user) {
      refreshWishlist();
    } else {
      setWishlistIds([]);
    }
  }, [user, refreshWishlist]);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      try {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        });
        if (res.status === 401) {
          toast("Please sign in to save items to your wishlist.", "info");
          return false;
        }
        const data = await res.json();
        if (!res.ok) {
          toast(data.error || "Could not update wishlist", "error");
          return false;
        }
        setWishlistIds(data.productIds ?? []);
        toast(data.added ? "Saved to your wishlist" : "Removed from wishlist", "success");
        return Boolean(data.added);
      } catch {
        toast("Network error while updating wishlist", "error");
        return false;
      }
    },
    [toast]
  );

  const addToCart = useCallback(
    async (input: { productId: string; variantSku: string; quantity?: number }) => {
      try {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productId: input.productId,
            variantSku: input.variantSku,
            quantity: input.quantity ?? 1,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          toast(data.error || "Could not add item to cart", "error");
          return false;
        }
        setCartCount(data.summary?.itemCount ?? 0);
        toast("Added to cart", "success");
        return true;
      } catch {
        toast("Network error while adding to cart", "error");
        return false;
      }
    },
    [toast]
  );

  return (
    <StoreContext.Provider
      value={{
        user,
        authLoading,
        cartCount,
        wishlistIds,
        refreshAuth,
        refreshCartCount,
        refreshWishlist,
        toggleWishlist,
        addToCart,
        toast,
        setCartCount,
      }}
    >
      {children}
      {/* Toast Stack */}
      <div
        aria-live="polite"
        className="no-print pointer-events-none fixed right-4 bottom-24 z-50 flex flex-col gap-2 sm:bottom-6"
      >
        {toasts.map((item) => (
          <div
            key={item.id}
            className="pointer-events-auto flex items-center gap-2.5 rounded-xl border border-[#E6DCD0] bg-white px-4 py-3 text-sm font-medium text-[#222222] shadow-editorial-lg"
          >
            {item.type === "success" && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />}
            {item.type === "error" && <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />}
            {item.type === "info" && <Info className="h-4 w-4 shrink-0 text-[#E8892B]" />}
            <span>{item.message}</span>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== item.id))}
              className="ml-1 text-[#5F5754] hover:text-[#222222]"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
