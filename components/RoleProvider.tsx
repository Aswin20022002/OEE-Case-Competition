"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { UserRole } from "@/lib/types";

const STORAGE_KEY = "oee-digital-twin:role";

interface RoleContextValue {
  role: UserRole | null;
  setRole: (role: UserRole | null) => void;
  hydrated: boolean;
}

const RoleContext = createContext<RoleContextValue | null>(null);

// Role selection is a personal display preference, not app data - kept in
// localStorage only (no backend), same "in-memory / browser-local" posture
// as the rest of this MVP's client state.
export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [role, setRoleState] = useState<UserRole | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY) as UserRole | null;
      if (stored) setRoleState(stored);
    } catch {
      // localStorage unavailable (private browsing etc.) - fall back to unset
    }
    setHydrated(true);
  }, []);

  const setRole = useCallback((next: UserRole | null) => {
    setRoleState(next);
    try {
      if (next) window.localStorage.setItem(STORAGE_KEY, next);
      else window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  return <RoleContext.Provider value={{ role, setRole, hydrated }}>{children}</RoleContext.Provider>;
}

export function useRole(): RoleContextValue {
  const ctx = useContext(RoleContext);
  if (!ctx) throw new Error("useRole must be used within RoleProvider");
  return ctx;
}
