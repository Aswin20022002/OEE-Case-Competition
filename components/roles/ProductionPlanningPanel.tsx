import Link from "next/link";
import { CalendarClock, PauseCircle, Zap } from "lucide-react";
import type { Asset } from "@/lib/types";
import { fmtCurrency, fmtNum } from "@/lib/format";
import { KpiStat } from "../KpiStat";
import { Panel, SectionLabel } from "../ui";

const MS_PER_DAY = 86_400_000;

export function ProductionPlanningPanel({ assets }: { assets: Asset[] }) {
  const scheduled = assets
    .filter((a) => a.intervention.strategyCategory !== "Continue Operation")
    .sort((a, b) => new Date(a.intervention.windowDate).getTime() - new Date(b.intervention.windowDate).getTime());

  const unconfirmedWindows = scheduled.filter((a) => !a.intervention.readiness.shutdownWindow);
  const productionLossExposed = scheduled.reduce((s, a) => s + a.intervention.productionLossDuringWindow, 0);
  const throughputRecoverable = scheduled.reduce((s, a) => s + a.intervention.expectedThroughputRecoveryUnits, 0);

  // Timeline strip: lay windows out on an actual date axis from today through the
  // furthest confirmed/needed slot, rather than a plain date-sorted list.
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const windowDates = scheduled.map((a) => new Date(a.intervention.windowDate));
  const maxDate = windowDates.length
    ? new Date(Math.max(...windowDates.map((d) => d.getTime()), today.getTime() + 14 * MS_PER_DAY))
    : new Date(today.getTime() + 28 * MS_PER_DAY);
  const totalSpanDays = Math.max(1, Math.round((maxDate.getTime() - today.getTime()) / MS_PER_DAY));

  const weekMarkers = Array.from({ length: Math.ceil(totalSpanDays / 7) + 1 }, (_, i) => {
    const d = new Date(today.getTime() + i * 7 * MS_PER_DAY);
    return { pct: (i * 7 * 100) / totalSpanDays, label: d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }) };
  }).filter((m) => m.pct <= 100);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3">
        <KpiStat
          label="Windows to schedule"
          value={`${scheduled.length}`}
          sub={`${unconfirmedWindows.length} still need a confirmed slot`}
          icon={CalendarClock}
          tone={unconfirmedWindows.length > 0 ? "amber" : "teal"}
        />
        <KpiStat
          label="Production loss during windows"
          value={fmtCurrency(productionLossExposed)}
          sub="Planned, absorbed by the schedule"
          icon={PauseCircle}
        />
        <KpiStat
          label="Throughput recoverable"
          value={`${fmtNum(throughputRecoverable)} units`}
          icon={Zap}
          tone="teal"
        />
      </div>

      <Panel>
        <SectionLabel index="P1">Maintenance Window Timeline</SectionLabel>

        {scheduled.length === 0 ? (
          <p className="py-2 font-body text-[13px] text-ink-dim">Nothing scheduled — every asset is in continued operation.</p>
        ) : (
          <div className="mt-1">
            {/* Date axis */}
            <div className="relative mb-3 h-4 border-b border-base-hair pb-1 pl-[152px] pr-2">
              {weekMarkers.map((m) => (
                <span
                  key={m.label + m.pct}
                  className="absolute top-0 -translate-x-1/2 font-mono text-[10px] text-ink-faint"
                  style={{ left: `calc(152px + ${m.pct}% * (100% - 152px) / 100)` }}
                >
                  {m.label}
                </span>
              ))}
            </div>

            <div className="space-y-1.5">
              {scheduled.map((a) => {
                const iv = a.intervention;
                const d = new Date(iv.windowDate);
                const dayOffset = Math.round((d.getTime() - today.getTime()) / MS_PER_DAY);
                const pct = Math.min(100, Math.max(0, (dayOffset * 100) / totalSpanDays));
                const confirmed = iv.readiness.shutdownWindow;
                return (
                  <Link
                    key={a.id}
                    href={`/asset/${a.id}`}
                    className="group flex items-center gap-3 rounded-sm py-1.5 pl-2 pr-2 transition-colors hover:bg-base-raised/30"
                  >
                    <div className="w-[132px] shrink-0 truncate font-body text-[12.5px] text-ink">{a.name}</div>
                    <div className="relative h-6 flex-1 rounded-sm bg-base-raised/50">
                      <div
                        className={
                          "absolute top-1/2 flex -translate-y-1/2 items-center gap-1.5 whitespace-nowrap rounded-sm border px-1.5 py-0.5 font-mono text-[10.5px] " +
                          (confirmed
                            ? "border-teal/40 bg-teal/15 text-teal"
                            : "border-amber/40 bg-amber/15 text-amber")
                        }
                        style={{
                          left: `${pct}%`,
                          transform: pct > 85 ? "translate(-100%, -50%)" : "translate(0, -50%)",
                        }}
                      >
                        <span className={"h-1.5 w-1.5 rounded-full " + (confirmed ? "bg-teal" : "bg-amber")} />
                        {d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" })} · {iv.action}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="mt-3 flex items-center gap-4 font-mono text-[11px]">
              <span className="flex items-center gap-1.5 text-teal">
                <span className="h-1.5 w-1.5 rounded-full bg-teal" /> Slot confirmed
              </span>
              <span className="flex items-center gap-1.5 text-amber">
                <span className="h-1.5 w-1.5 rounded-full bg-amber" /> Needs slot
              </span>
            </div>
          </div>
        )}
      </Panel>
    </div>
  );
}
