import Link from "next/link";
import { Activity, AlertOctagon, Clock3 } from "lucide-react";
import type { Asset } from "@/lib/types";
import { fmtPct } from "@/lib/format";
import { KpiStat } from "../KpiStat";
import { Panel, RiskPill, SectionLabel } from "../ui";

export function ShopFloorPanel({ assets }: { assets: Asset[] }) {
  const atRisk = assets
    .filter((a) => a.riskLevel === "Critical" || a.riskLevel === "Elevated")
    .sort((a, b) => b.riskScore - a.riskScore);

  const dueThisShift = assets.filter(
    (a) => a.intervention.window === "This shift" || a.intervention.window === "Within 48 hours",
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3">
        <KpiStat label="Assets needing attention" value={`${atRisk.length}`} icon={AlertOctagon} tone={atRisk.length > 0 ? "red" : "teal"} />
        <KpiStat label="Actions due this shift" value={`${dueThisShift.length}`} icon={Clock3} tone="amber" />
        <KpiStat
          label="Fleet health, right now"
          value={fmtPct(assets.reduce((s, a) => s + a.healthIndex, 0) / (100 * (assets.length || 1)))}
          icon={Activity}
        />
      </div>

      <Panel>
        <SectionLabel index="S1">Watch List — This Shift</SectionLabel>
        {atRisk.length === 0 ? (
          <p className="py-2 font-body text-[13px] text-ink-dim">Nothing at elevated or critical risk right now.</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {atRisk.map((a) => {
              const critical = a.riskLevel === "Critical";
              return (
                <Link
                  key={a.id}
                  href={`/asset/${a.id}`}
                  className={
                    "group relative flex flex-col justify-between overflow-hidden rounded-md border p-3.5 transition-colors " +
                    (critical
                      ? "border-red/40 bg-red/[0.07] hover:bg-red/[0.12]"
                      : "border-amber/40 bg-amber/[0.06] hover:bg-amber/[0.1]")
                  }
                >
                  {critical && (
                    <span className="absolute right-0 top-0 h-1.5 w-1.5 -translate-y-px translate-x-px animate-pulseDot rounded-full bg-red" />
                  )}
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="truncate font-body text-[14px] font-medium text-ink">{a.name}</span>
                      <RiskPill level={a.riskLevel} />
                    </div>
                    <div className="mt-2 font-mono text-[11px] leading-relaxed text-ink-dim">
                      Watch for: {a.failure.contributingFactors[0]}
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-base-hair/60 pt-2.5">
                    <div className="flex items-baseline gap-1">
                      <span className="font-mono text-[10px] uppercase tracking-wide text-ink-faint">Health</span>
                      <span className={"num-tab font-display text-[17px] font-semibold " + (critical ? "text-red" : "text-amber")}>
                        {a.healthIndex}
                      </span>
                    </div>
                    <span className="rounded-sm border border-base-border bg-base-raised px-2 py-0.5 font-mono text-[10.5px] text-ink-dim">
                      {a.intervention.action}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </Panel>
    </div>
  );
}
