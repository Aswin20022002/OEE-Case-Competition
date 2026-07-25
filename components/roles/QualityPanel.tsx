"use client";

import Link from "next/link";
import { AlertTriangle, Gauge, ScanSearch } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Asset } from "@/lib/types";
import { fmtHours, fmtPct } from "@/lib/format";
import { AXIS_LINE_STYLE, AXIS_TICK_STYLE, CHART_COLORS, CHART_TOOLTIP_STYLE } from "@/lib/chartTheme";
import { KpiStat } from "../KpiStat";
import { Panel, SectionLabel } from "../ui";

const QUALITY_THRESHOLD = 0.95;

export function QualityPanel({ assets }: { assets: Asset[] }) {
  const avgQuality = assets.reduce((s, a) => s + a.quality, 0) / (assets.length || 1);
  const qualityLossHours = assets.reduce(
    (s, a) => s + a.sixBigLosses.filter((l) => l.component === "Quality").reduce((s2, l) => s2 + l.hours, 0),
    0,
  );
  const belowThreshold = assets.filter((a) => a.quality < QUALITY_THRESHOLD).sort((a, b) => a.quality - b.quality);

  // Defect Pareto: rank assets by their Quality-component loss hours, descending,
  // with a cumulative-% line so the "vital few" contributors are visible at a glance.
  const rankedByLoss = [...assets]
    .map((a) => ({
      id: a.id,
      name: a.name,
      hours: a.sixBigLosses.filter((l) => l.component === "Quality").reduce((s, l) => s + l.hours, 0),
      quality: a.quality,
    }))
    .filter((d) => d.hours > 0)
    .sort((a, b) => b.hours - a.hours)
    .slice(0, 8);

  const totalRankedHours = rankedByLoss.reduce((s, d) => s + d.hours, 0);
  let cum = 0;
  const paretoData = rankedByLoss.map((d) => {
    cum += d.hours;
    return {
      ...d,
      cumPct: totalRankedHours ? Math.round((cum / totalRankedHours) * 1000) / 10 : 0,
    };
  });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3">
        <KpiStat
          label="Fleet quality rate"
          value={fmtPct(avgQuality)}
          sub="Six Big Loss — Quality component"
          icon={Gauge}
          tone={avgQuality >= QUALITY_THRESHOLD ? "teal" : "amber"}
        />
        <KpiStat
          label="Quality-loss hours (28d)"
          value={fmtHours(qualityLossHours)}
          sub="Process defects + startup/yield loss"
          icon={AlertTriangle}
          tone="red"
        />
        <KpiStat
          label="Assets below 95% quality"
          value={`${belowThreshold.length} / ${assets.length}`}
          icon={ScanSearch}
        />
      </div>

      <Panel>
        <SectionLabel index="Q1">Defect Pareto — Quality-Loss Hours by Asset</SectionLabel>
        {paretoData.length === 0 ? (
          <p className="py-2 font-body text-[13px] text-ink-dim">No quality-component loss recorded in this window.</p>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <ComposedChart data={paretoData} margin={{ top: 8, right: 8, left: -18, bottom: 44 }}>
              <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
              <XAxis
                dataKey="name"
                tick={AXIS_TICK_STYLE}
                angle={-32}
                textAnchor="end"
                interval={0}
                axisLine={AXIS_LINE_STYLE}
                tickLine={false}
              />
              <YAxis
                yAxisId="left"
                tick={AXIS_TICK_STYLE}
                axisLine={false}
                tickLine={false}
                label={{ value: "Hours", angle: -90, position: "insideLeft", fill: CHART_COLORS.inkFaint, fontSize: 10.5 }}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                domain={[0, 100]}
                tick={AXIS_TICK_STYLE}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                {...CHART_TOOLTIP_STYLE}
                formatter={(v: number, name: string) =>
                  name === "cumPct" ? [`${v}%`, "Cumulative"] : [fmtHours(v), "Quality-loss hours"]
                }
              />
              <Bar yAxisId="left" dataKey="hours" radius={[2, 2, 0, 0]} maxBarSize={38}>
                {paretoData.map((d) => (
                  <Cell key={d.id} fill={d.quality < 0.9 ? CHART_COLORS.red : CHART_COLORS.amber} />
                ))}
              </Bar>
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="cumPct"
                stroke={CHART_COLORS.cyan}
                strokeWidth={1.75}
                dot={{ r: 2.5, fill: CHART_COLORS.cyan }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </Panel>

      <Panel>
        <SectionLabel index="Q2">Assets Needing Quality Attention</SectionLabel>
        {belowThreshold.length === 0 ? (
          <p className="py-2 font-body text-[13px] text-ink-dim">
            Every monitored asset is holding at or above the {fmtPct(QUALITY_THRESHOLD, 0)} quality benchmark.
          </p>
        ) : (
          <div className="divide-y divide-base-hair">
            {belowThreshold.map((a) => {
              const qualityLosses = a.sixBigLosses.filter((l) => l.component === "Quality");
              return (
                <Link
                  key={a.id}
                  href={`/asset/${a.id}`}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 transition-colors hover:bg-base-raised/30"
                >
                  <div className="min-w-0">
                    <div className="truncate font-body text-[13px] text-ink">{a.name}</div>
                    <div className="mt-0.5 font-mono text-[11px] text-ink-faint">
                      {qualityLosses.map((l) => `${l.label} (${fmtHours(l.hours)})`).join(" · ") || "No quality-loss detail"}
                    </div>
                  </div>
                  <span className="num-tab font-mono text-[14px] text-amber">{fmtPct(a.quality)}</span>
                </Link>
              );
            })}
          </div>
        )}
      </Panel>
    </div>
  );
}
