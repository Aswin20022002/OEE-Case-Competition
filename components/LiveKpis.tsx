"use client";

import { CheckCircle2, Wallet } from "lucide-react";
import type { Asset } from "@/lib/types";
import { fmtCurrency } from "@/lib/format";
import { useLiveInterventionStats } from "@/lib/live-stats";
import { KpiStat } from "./KpiStat";

export function ValueAtStakeKpi({
  assets,
  totalValueAtStake,
}: {
  assets: Asset[];
  totalValueAtStake: number;
}) {
  const { recoverableValue } = useLiveInterventionStats(assets);
  return (
    <KpiStat
      label="Enterprise value at stake"
      value={fmtCurrency(totalValueAtStake)}
      sub={`${fmtCurrency(recoverableValue)} recoverable from approved actions`}
      icon={Wallet}
      tone="amber"
    />
  );
}

export function RecoverableValueKpi({ assets }: { assets: Asset[] }) {
  const { recoverableValue } = useLiveInterventionStats(assets);
  return (
    <KpiStat
      label="Recoverable enterprise value"
      value={fmtCurrency(recoverableValue)}
      sub="From interventions approved this session"
      icon={Wallet}
      tone="amber"
    />
  );
}

export function ApprovedCountKpi({ assets }: { assets: Asset[] }) {
  const { approvedCount } = useLiveInterventionStats(assets);
  const pending = assets.length - approvedCount;
  return (
    <KpiStat
      label="Approved for scheduling"
      value={`${approvedCount}`}
      sub={`${pending} pending a decision`}
      icon={CheckCircle2}
      tone="teal"
    />
  );
}
