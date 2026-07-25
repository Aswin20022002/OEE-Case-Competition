"use client";

import { CheckCircle2, Undo2 } from "lucide-react";
import clsx from "clsx";
import type { Asset } from "@/lib/types";
import { fmtCurrency } from "@/lib/format";
import { useAppState } from "./AppStateProvider";

export function InterventionActionBar({ asset }: { asset: Asset }) {
  const { isApproved, toggleApproval } = useAppState();
  const approved = isApproved(asset.id, asset.intervention.approved);

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-base-hair bg-base-raised/40 px-4 py-3">
      <div className="font-mono text-[11px] text-ink-dim">
        {approved
          ? `Approved for scheduling \u2014 ${fmtCurrency(asset.intervention.enterpriseValue)} of value locked in for this window.`
          : "This action is awaiting a scheduling decision."}
      </div>
      <button
        onClick={() => toggleApproval(asset.id, asset.intervention.approved)}
        className={clsx(
          "flex items-center gap-1.5 whitespace-nowrap rounded-sm border px-3 py-1.5 font-mono text-[11.5px] transition-colors",
          approved
            ? "border-base-border bg-base-raised text-ink-dim hover:text-amber"
            : "border-teal/40 bg-teal/10 text-teal hover:bg-teal/20",
        )}
      >
        {approved ? (
          <>
            <Undo2 className="h-3.5 w-3.5" /> Defer decision
          </>
        ) : (
          <>
            <CheckCircle2 className="h-3.5 w-3.5" /> Approve &amp; schedule
          </>
        )}
      </button>
    </div>
  );
}
