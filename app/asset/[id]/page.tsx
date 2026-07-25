import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Gauge, Clock, TrendingDown, Wallet2 } from "lucide-react";
import { getAsset, getAssets } from "@/lib/data";
import { fmtCurrency, fmtPct } from "@/lib/format";
import { Panel, SectionLabel, RiskPill, Divider } from "@/components/ui";
import { HealthGauge } from "@/components/HealthGauge";
import { OeeLossTree } from "@/components/OeeLossTree";
import { DowntimePareto } from "@/components/DowntimePareto";
import { DegradationCurve } from "@/components/DegradationCurve";
import { ValueAtStakeBars } from "@/components/ValueAtStakeBars";
import { DecisionHierarchy } from "@/components/DecisionHierarchy";
import { InterventionActionBar } from "@/components/InterventionActionBar";

export function generateStaticParams() {
  return getAssets().map((a) => ({ id: a.id }));
}

export default function AssetPage({ params }: { params: { id: string } }) {
  const asset = getAsset(params.id);
  if (!asset) notFound();

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-mono text-[11.5px] text-ink-faint transition-colors hover:text-amber"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Fleet overview
        </Link>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="animate-rise">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-amber/80">
              {asset.line}
            </span>
            {asset.criticality === "Bottleneck" && (
              <span className="rounded-sm border border-amber/30 bg-amber/10 px-1.5 py-0.5 font-mono text-[10px] uppercase text-amber">
                ★ Bottleneck
              </span>
            )}
          </div>
          <h1 className="mt-1 font-display text-[26px] font-semibold text-ink">{asset.name}</h1>
          <p className="mt-1.5 max-w-2xl font-body text-[13.5px] text-ink-dim">{asset.type} · {asset.plant}</p>
        </div>
        <div className="flex items-center gap-4">
          <RiskPill level={asset.riskLevel} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-[auto_1fr]">
        <Panel className="flex items-center justify-center">
          <HealthGauge value={asset.healthIndex} />
        </Panel>
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
          <Metric icon={Gauge} label="OEE" value={fmtPct(asset.oee)} sub={`A ${fmtPct(asset.availability, 0)} · P ${fmtPct(asset.performance, 0)} · Q ${fmtPct(asset.quality, 0)}`} />
          <Metric icon={Clock} label="Remaining Useful Life" value={`${asset.rulDays}d`} sub={`Range ${asset.rulLowDays}–${asset.rulHighDays}d`} />
          <Metric icon={TrendingDown} label="Risk Score" value={`${asset.riskScore}/100`} sub={asset.riskLevel} tone={asset.riskLevel === "Critical" ? "red" : asset.riskLevel === "Elevated" ? "amber" : "default"} />
          <Metric icon={Wallet2} label="Enterprise Value at Stake" value={fmtCurrency(asset.valueAtStake.business)} sub={`Technical ${fmtCurrency(asset.valueAtStake.technical)}`} tone="amber" />
        </div>
      </div>

      <div>
        <SectionLabel index="01" right={<span className="font-mono text-[10.5px] text-ink-faint">Layer 1 · OEE Loss Tree Engine</span>}>
          OEE Loss Tree
        </SectionLabel>
        <Panel>
          <OeeLossTree asset={asset} />
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          <SectionLabel index="01.1" right={<span className="font-mono text-[10.5px] text-ink-faint">Downtime Driver Analysis</span>}>
            Downtime Pareto
          </SectionLabel>
          <Panel>
            <DowntimePareto data={asset.downtime} />
          </Panel>
        </div>
        <div>
          <SectionLabel index="03" right={<span className="font-mono text-[10.5px] text-ink-faint">Layer 3 · Prognostics Engine (RUL)</span>}>
            Degradation & Forecast
          </SectionLabel>
          <Panel>
            <DegradationCurve history={asset.healthHistory} rulDays={asset.rulDays} />
            <div className="mt-3 flex items-center gap-4 font-mono text-[10.5px] text-ink-faint">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm bg-teal" /> Observed
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm bg-amber" /> Forecast (Random Survival Forest)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm bg-red/60" /> Failure threshold
              </span>
            </div>
          </Panel>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          <SectionLabel index="02" right={<span className="font-mono text-[10.5px] text-ink-faint">Layer 2 · Root Cause Analysis Engine</span>}>
            Failure Intelligence
          </SectionLabel>
          <Panel className="space-y-4">
            <div>
              <div className="font-mono text-[10.5px] uppercase tracking-wide text-ink-faint">Failure mode</div>
              <div className="mt-1 font-display text-[15px] font-medium text-ink">{asset.failure.failureMode}</div>
            </div>
            <div>
              <div className="font-mono text-[10.5px] uppercase tracking-wide text-ink-faint">Most probable root cause</div>
              <div className="mt-1 font-body text-[13px] leading-relaxed text-ink-dim">{asset.failure.rootCause}</div>
            </div>
            <div className="flex items-center gap-3">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-base-hair">
                <div className="h-full rounded-full bg-cyan" style={{ width: `${asset.failure.confidence * 100}%` }} />
              </div>
              <span className="num-tab font-mono text-xs text-ink-dim">{Math.round(asset.failure.confidence * 100)}% confidence</span>
            </div>
            <Divider />
            <div>
              <div className="mb-2 font-mono text-[10.5px] uppercase tracking-wide text-ink-faint">Contributing factors</div>
              <ul className="space-y-1.5">
                {asset.failure.contributingFactors.map((f) => (
                  <li key={f} className="flex items-start gap-2 font-body text-[12.5px] text-ink-dim">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
            <div className="font-mono text-[10.5px] text-ink-faint">
              Detected {asset.failure.detectedHoursAgo}h ago · classified under {asset.sixBigLosses.find(l => l.key === asset.failure.sixBigLoss)?.label}
            </div>
          </Panel>
        </div>
        <div>
          <SectionLabel index="03.2" right={<span className="font-mono text-[10.5px] text-ink-faint">Business Value-at-Stake Engine</span>}>
            Value at Stake
          </SectionLabel>
          <Panel>
            <ValueAtStakeBars vas={asset.valueAtStake} />
          </Panel>
        </div>
      </div>

      <div>
        <SectionLabel index="04" right={<span className="font-mono text-[10.5px] text-ink-faint">Layer 4 · Recommendation & Explainability Engine</span>}>
          Recommended Intervention
        </SectionLabel>
        <Panel>
          <DecisionHierarchy asset={asset} />
        </Panel>
      </div>
    </div>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
  sub,
  tone = "default",
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  sub?: string;
  tone?: "default" | "amber" | "red";
}) {
  const toneClass = tone === "amber" ? "text-amber" : tone === "red" ? "text-red" : "text-ink";
  return (
    <Panel className="flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-faint">{label}</span>
        <Icon className="h-3.5 w-3.5 text-ink-faint" strokeWidth={2} />
      </div>
      <div className={`num-tab mt-2 font-display text-[19px] font-semibold ${toneClass}`}>{value}</div>
      {sub && <div className="mt-1 font-mono text-[10.5px] text-ink-faint">{sub}</div>}
    </Panel>
  );
}
