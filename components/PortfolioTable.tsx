"use client";

import { useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { ChevronDown } from "lucide-react";
import type { Asset } from "@/lib/types";
import { fmtCurrency } from "@/lib/format";
import { RiskPill } from "./ui";
import { DecisionHierarchy } from "./DecisionHierarchy";
import { useAppState } from "./AppStateProvider";

const CATEGORY_STYLE: Record<string, string> = {
  "Continue Operation": "text-teal border-teal/30 bg-teal/10",
  "Degradation Mitigation": "text-cyan border-cyan/30 bg-cyan/10",
  "Planned Maintenance": "text-amber border-amber/30 bg-amber/10",
  "Asset Renewal": "text-red border-red/30 bg-red/10",
};

export function PortfolioTable({ assets }: { assets: Asset[] }) {
  const [expanded, setExpanded] = useState<string | null>(assets[0]?.id ?? null);
  const { isApproved, toggleApproval } = useAppState();

  return (
    <div className="overflow-hidden rounded-md border border-base-border bg-base-panel shadow-panel">
      <table className="w-full min-w-[1000px] border-collapse text-left">
        <thead>
          <tr className="border-b border-base-border font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-faint">
            <th className="px-4 py-3 font-medium">Rank</th>
            <th className="px-4 py-3 font-medium">Asset</th>
            <th className="px-4 py-3 font-medium">Strategy</th>
            <th className="px-4 py-3 font-medium">Risk</th>
            <th className="px-4 py-3 font-medium">Enterprise Value</th>
            <th className="px-4 py-3 font-medium">Utility Score</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3"></th>
          </tr>
        </thead>
        <tbody>
          {assets.map((a, i) => {
            const isOpen = expanded === a.id;
            return (
              <>
                <tr
                  key={a.id}
                  onClick={() => setExpanded(isOpen ? null : a.id)}
                  className={clsx(
                    "cursor-pointer border-b border-base-hair transition-colors hover:bg-base-raised/60",
                    isOpen && "bg-base-raised/40",
                  )}
                >
                  <td className="px-4 py-3 font-mono text-xs text-ink-faint">{String(i + 1).padStart(2, "0")}</td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/asset/${a.id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="font-body text-[13.5px] font-medium text-ink hover:text-amber"
                    >
                      {a.name}
                    </Link>
                    <div className="font-mono text-[10.5px] text-ink-faint">{a.line}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={clsx(
                        "inline-block rounded-sm border px-2 py-0.5 font-mono text-[10.5px]",
                        CATEGORY_STYLE[a.intervention.strategyCategory],
                      )}
                    >
                      {a.intervention.strategyCategory}
                    </span>
                    <div className="mt-1 font-mono text-[10.5px] text-ink-faint">{a.intervention.action}</div>
                  </td>
                  <td className="px-4 py-3">
                    <RiskPill level={a.riskLevel} />
                  </td>
                  <td className="px-4 py-3 num-tab font-mono text-[13px] text-ink">
                    {fmtCurrency(a.intervention.enterpriseValue)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-base-hair">
                        <div
                          className="h-full rounded-full bg-amber"
                          style={{ width: `${a.intervention.utilityScore}%` }}
                        />
                      </div>
                      <span className="num-tab font-mono text-xs text-ink-dim">{a.intervention.utilityScore}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => toggleApproval(a.id, a.intervention.approved)}
                      className={clsx(
                        "rounded-sm border px-2 py-1 font-mono text-[10.5px] transition-colors",
                        isApproved(a.id, a.intervention.approved)
                          ? "border-teal/40 bg-teal/10 text-teal hover:bg-teal/20"
                          : "border-amber/40 bg-amber/10 text-amber hover:bg-amber/20",
                      )}
                    >
                      {isApproved(a.id, a.intervention.approved) ? "\u2713 Approved" : "Approve"}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <ChevronDown
                      className={clsx("ml-auto h-4 w-4 text-ink-faint transition-transform", isOpen && "rotate-180")}
                    />
                  </td>
                </tr>
                {isOpen && (
                  <tr key={`${a.id}-detail`} className="border-b border-base-hair bg-base-raised/20">
                    <td colSpan={8} className="px-6 py-5">
                      <DecisionHierarchy asset={a} />
                    </td>
                  </tr>
                )}
              </>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
