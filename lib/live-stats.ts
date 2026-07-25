"use client";

import { useAppState } from "@/components/AppStateProvider";
import type { Asset } from "./types";

export function useLiveInterventionStats(assets: Asset[]) {
  const { isApproved } = useAppState();
  let recoverableValue = 0;
  let approvedCount = 0;
  for (const a of assets) {
    if (isApproved(a.id, a.intervention.approved)) {
      recoverableValue += a.intervention.enterpriseValue;
      approvedCount += 1;
    }
  }
  return { recoverableValue, approvedCount };
}
