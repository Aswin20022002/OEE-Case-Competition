import { Gauge, ShieldAlert, TrendingUp } from "lucide-react";
import { getAssets, getFleetKpis } from "@/lib/data";
import { fmtPct } from "@/lib/format";
import { KpiStat } from "@/components/KpiStat";
import { FleetTable } from "@/components/FleetTable";
import { FleetAssistant } from "@/components/FleetAssistant";
import { ValueAtStakeKpi } from "@/components/LiveKpis";
import { RoleDashboardSection } from "@/components/RoleDashboardSection";
import { Panel, SectionLabel } from "@/components/ui";

export default function OverviewPage() {
  const assets = getAssets();
  const kpi = getFleetKpis();
  const criticalAssets = assets.filter((a) => a.riskLevel === "Critical");

  return (
    <div className="space-y-8">
      <div className="animate-rise">
        <div className="mb-1 font-mono text-[11px] uppercase tracking-[0.16em] text-amber/80">
          {assets[0]?.plant ?? "Plant"} · Fleet digital twin
        </div>
        <h1 className="font-display text-[26px] font-semibold text-ink">Fleet Overview</h1>
        <p className="mt-1.5 max-w-2xl font-body text-[13.5px] text-ink-dim">
          Live read on Availability, Performance and Quality across {kpi.totalAssets} monitored assets, with
          AI-estimated health, remaining useful life and enterprise value at stake feeding the Layer 4 intervention
          portfolio.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-4">
        <KpiStat label="Fleet OEE" value={fmtPct(kpi.avgOee)} sub={`World-class benchmark 85%`} icon={Gauge} />
        <KpiStat
          label="Availability · Performance · Quality"
          value={`${(kpi.avgAvailability * 100).toFixed(0)} / ${(kpi.avgPerformance * 100).toFixed(0)} / ${(kpi.avgQuality * 100).toFixed(0)}`}
          sub="TPM six big loss basis"
          icon={TrendingUp}
        />
        <KpiStat
          label="Assets at risk"
          value={`${kpi.atRisk} / ${kpi.totalAssets}`}
          sub="Elevated or Critical risk level"
          icon={ShieldAlert}
          tone={kpi.atRisk > 0 ? "amber" : "teal"}
        />
        <ValueAtStakeKpi assets={assets} totalValueAtStake={kpi.totalValueAtStake} />
      </div>

      {criticalAssets.length > 0 && (
        <Panel className="border-red/25 bg-red/[0.04]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-wider text-red">
                {criticalAssets.length} asset{criticalAssets.length > 1 ? "s" : ""} at critical risk
              </div>
              <div className="mt-1 font-body text-[13px] text-ink-dim">
                {criticalAssets.map((a) => a.name).join(" · ")}. The dynamic risk engine flags failure probability
                rising faster than the current maintenance plan can absorb.
              </div>
            </div>
            <a
              href="/interventions"
              className="whitespace-nowrap rounded-sm border border-red/40 bg-red/10 px-3.5 py-2 font-mono text-[11.5px] text-red transition-colors hover:bg-red/20"
            >
              Review portfolio →
            </a>
          </div>
        </Panel>
      )}

      <RoleDashboardSection assets={assets} />

      <FleetAssistant assets={assets} kpi={kpi} />

      <div>
        <SectionLabel index="02">Asset Fleet</SectionLabel>
        <FleetTable assets={assets} />
      </div>
    </div>
  );
}
