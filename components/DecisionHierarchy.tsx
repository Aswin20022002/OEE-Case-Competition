"use client";

import clsx from "clsx";
import { Check, X, ChevronRight } from "lucide-react";
import type { Asset } from "@/lib/types";
import { fmtCurrency, fmtDays } from "@/lib/format";
import { useAppState } from "./AppStateProvider";

export function DecisionHierarchy({ asset }: { asset: Asset }) {
  const iv = asset.intervention;
  const { isApproved } = useAppState();
  const approved = isApproved(asset.id, iv.approved);
  const steps = [
    iv.strategyCategory,
    iv.action,
    iv.window,
    `+${iv.expectedOeeRecoveryPts.toFixed(1)} pts OEE recovery`,
    `${fmtCurrency(iv.enterpriseValue)} enterprise value`,
  ];

  const readinessItems: { key: string; label: string; ok: boolean }[] = [
    { key: "spare", label: "Spare availability", ok: iv.readiness.spare },
    { key: "crew", label: "Crew", ok: iv.readiness.crew },
    { key: "contractor", label: "Contractor", ok: iv.readiness.contractor },
    { key: "shutdownWindow", label: "Shutdown window", ok: iv.readiness.shutdownWindow },
    { key: "permit", label: "Permit", ok: iv.readiness.permit },
    { key: "budget", label: "Budget", ok: iv.readiness.budget },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-1.5">
        {steps.map((s, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <span className="rounded-sm border border-base-border bg-base-raised px-2.5 py-1 font-mono text-[11px] text-ink-dim">
              {s}
            </span>
            {i < steps.length - 1 && <ChevronRight className="h-3 w-3 text-ink-faint" />}
          </div>
        ))}
        <ChevronRight className="h-3 w-3 text-ink-faint" />
        <span
          className={clsx(
            "rounded-sm border px-2.5 py-1 font-mono text-[11px] font-medium",
            approved ? "border-teal/40 bg-teal/10 text-teal" : "border-amber/40 bg-amber/10 text-amber",
          )}
        >
          {approved ? "Approved for scheduling" : "Pending readiness"}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {readinessItems.map((r) => (
          <div
            key={r.key}
            className={clsx(
              "flex items-center gap-2 rounded-sm border px-2.5 py-2",
              r.ok ? "border-base-border bg-base-raised" : "border-red/30 bg-red/5",
            )}
          >
            {r.ok ? (
              <Check className="h-3.5 w-3.5 shrink-0 text-teal" />
            ) : (
              <X className="h-3.5 w-3.5 shrink-0 text-red" />
            )}
            <span className={clsx("font-mono text-[11px]", r.ok ? "text-ink-dim" : "text-red")}>{r.label}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 border-t border-base-hair pt-4 sm:grid-cols-4">
        <Metric label="MTBF impact" value={`+${iv.mtbfImprovementPct}%`} />
        <Metric label="MTTR impact" value={`-${iv.mttrReductionPct}%`} />
        <Metric label="Execution cost" value={fmtCurrency(iv.executionCost)} />
        <Metric label="RUL today" value={fmtDays(asset.rulDays)} />
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="font-mono text-[10px] uppercase tracking-wide text-ink-faint">{label}</div>
      <div className="num-tab mt-0.5 font-display text-[15px] text-ink">{value}</div>
    </div>
  );
}
