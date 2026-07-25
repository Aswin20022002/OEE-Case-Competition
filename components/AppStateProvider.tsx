"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";

interface AppStateValue {
  isApproved: (assetId: string, defaultApproved: boolean) => boolean;
  toggleApproval: (assetId: string, defaultApproved: boolean) => void;
}

const AppStateContext = createContext<AppStateValue | null>(null);

// Tracks scheduling decisions made in this session, keyed by asset id. A
// missing key means "use the engine's default recommendation"; a present
// key means a person has explicitly approved or deferred that action.
// This is intentionally in-memory only (no backend, no persistence) -
// consistent with the rest of this MVP.
export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});

  const isApproved = useCallback(
    (assetId: string, defaultApproved: boolean) => overrides[assetId] ?? defaultApproved,
    [overrides],
  );

  const toggleApproval = useCallback((assetId: string, defaultApproved: boolean) => {
    setOverrides((prev) => {
      const current = prev[assetId] ?? defaultApproved;
      return { ...prev, [assetId]: !current };
    });
  }, []);

  const value = useMemo(() => ({ isApproved, toggleApproval }), [isApproved, toggleApproval]);

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppStateValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error("useAppState must be used within AppStateProvider");
  return ctx;
}
