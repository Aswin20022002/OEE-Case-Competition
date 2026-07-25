import Link from "next/link";
import clsx from "clsx";
import { Check, ClipboardList, ShieldAlert, Wrench, X } from "lucide-react";
import type { Asset } from "@/lib/types";
import { KpiStat } from "../KpiStat";
import { Panel, SectionLabel } from "../ui";

function readyCount(a: Asset) {
  return Object.values(a.intervention.readiness).filter(Boolean).length;
}

export function MaintenancePanel({ assets }: { assets: Asset[] }) {
  const open = assets.filter((a) => a.intervention.strategyCategory !== "Continue Operation");
  const readyToExecute = open.filter((a) => readyCount(a) === 6);
  const blocked = open.filter((a) => readyCount(a) < 6).sort((a, b) => readyCount(a) - readyCount(b));

  const READINESS_KEYS: { key: keyof Asset["intervention"]["readiness"]; label: string }[] = [
    { key: "spare", label: "Spare" },
    { key: "crew", label: "Crew" },
    { key: "contractor", label: "Contractor" },
    { key: "shutdownWindow", label: "Window" },
    { key: "permit", label: "Permit" },
    { key: "budget", label: "Budget" },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3">
        <KpiStat label="Open interventions" value={`${open.length}`} icon={ClipboardList} />
        <KpiStat label="Ready to execute" value={`${readyToExecute.length}`} icon={Check} tone="teal" />
        <KpiStat label="Blocked on readiness" value={`${blocked.length}`} icon={ShieldAlert} tone={blocked.length > 0 ? "amber" : "teal"} />
      </div>

      <Panel>
        <SectionLabel index="M1">Execution Readiness Queue</SectionLabel>
        <div className="divide-y divide-base-hair">
          {[...blocked, ...readyToExecute].map((a) => {
            const iv = a.intervention;
            return (
              <Link
                key={a.id}
                href={`/asset/${a.id}`}
                className="flex flex-col gap-2.5 py-3 transition-colors hover:bg-base-raised/30 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Wrench className="h-3.5 w-3.5 shrink-0 text-ink-faint" />
                    <span className="truncate font-body text-[13px] text-ink">{a.name}</span>
                  </div>
                  <div className="mt-0.5 pl-[22px] font-mono text-[11px] text-ink-faint">
                    {iv.action} · {iv.window}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 pl-[22px] sm:pl-0">
                  {READINESS_KEYS.map((r) => {
                    const ok = iv.readiness[r.key];
                    return (
                      <span
                        key={r.key}
                        title={r.label}
                        className={clsx(
                          "flex items-center gap-1 rounded-sm border px-1.5 py-0.5 font-mono text-[10px]",
                          ok ? "border-base-border bg-base-raised text-ink-dim" : "border-red/30 bg-red/5 text-red",
                        )}
                      >
                        {ok ? <Check className="h-2.5 w-2.5" /> : <X className="h-2.5 w-2.5" />}
                        {r.label}
                      </span>
                    );
                  })}
                </div>
              </Link>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}
