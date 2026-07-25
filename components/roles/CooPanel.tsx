"use client";

import Link from "next/link";
import { ArrowUpRight, Landmark, TrendingDown, Wallet } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Asset, StrategyCategory } from "@/lib/types";
import { fmtCurrency, fmtPct } from "@/lib/format";
import { AXIS_LINE_STYLE, AXIS_TICK_STYLE, CHART_COLORS, CHART_TOOLTIP_STYLE } from "@/lib/chartTheme";
import { KpiStat } from "../KpiStat";
import { Panel, SectionLabel } from "../ui";

const STRATEGY_ORDER: StrategyCategory[] = [
  "Asset Renewal",
  "Planned Maintenance",
  "Degradation Mitigation",
  "Continue Operation",
];

const STRATEGY_COLOR: Record<StrategyCategory, string> = {
  "Asset Renewal": CHART_COLORS.red,
  "Planned Maintenance": CHART_COLORS.amber,
  "Degradation Mitigation": CHART_COLORS.cyan,
  "Continue Operation": CHART_COLORS.teal,
};

export function CooPanel({ assets }: { assets: Asset[] }) {
  const totalValueAtStake = assets.reduce((s, a) => s + a.valueAtStake.business, 0);
  const approved = assets.filter((a) => a.intervention.approved);
  const pending = assets.filter((a) => !a.intervention.approved);
  const recoverableValue = approved.reduce((s, a) => s + a.intervention.enterpriseValue, 0);
  const exposedDelayValue = pending.reduce((s, a) => s + a.intervention.delayPenaltyPerWeek, 0);
  const approvalRate = assets.length ? approved.length / assets.length : 0;

  const byStrategy = STRATEGY_ORDER.map((cat) => ({
    strategy: cat,
    value: assets
      .filter((a) => a.intervention.strategyCategory === cat)
      .reduce((s, a) => s + a.valueAtStake.business, 0),
    count: assets.filter((a) => a.intervention.strategyCategory === cat).length,
  })).filter((d) => d.count > 0);

  const approvedValue = approved.reduce((s, a) => s + a.valueAtStake.business, 0);
  const pendingValue = pending.reduce((s, a) => s + a.valueAtStake.business, 0);
  const funnelData = [{ name: "Portfolio", approved: approvedValue, pending: pendingValue }];

  const topExposure = [...assets].sort((a, b) => b.valueAtStake.business - a.valueAtStake.business).slice(0, 5);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-4">
        <KpiStat label="Total value at stake" value={fmtCurrency(totalValueAtStake)} icon={Wallet} tone="amber" />
        <KpiStat
          label="Recoverable, approved"
          value={fmtCurrency(recoverableValue)}
          sub={`${approved.length} of ${assets.length} actions approved`}
          icon={Landmark}
          tone="teal"
        />
        <KpiStat
          label="Exposed if delayed"
          value={`${fmtCurrency(exposedDelayValue)}/wk`}
          sub={`${pending.length} action${pending.length === 1 ? "" : "s"} awaiting a decision`}
          icon={TrendingDown}
          tone="red"
        />
        <KpiStat label="Portfolio approval rate" value={fmtPct(approvalRate, 0)} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <Panel className="lg:col-span-3">
          <SectionLabel index="C1">Value at Stake by Strategy</SectionLabel>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byStrategy} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 4 }}>
              <CartesianGrid stroke={CHART_COLORS.grid} horizontal={false} />
              <XAxis
                type="number"
                tickFormatter={(v) => fmtCurrency(v)}
                tick={AXIS_TICK_STYLE}
                axisLine={AXIS_LINE_STYLE}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="strategy"
                width={132}
                tick={AXIS_TICK_STYLE}
                axisLine={AXIS_LINE_STYLE}
                tickLine={false}
              />
              <Tooltip
                {...CHART_TOOLTIP_STYLE}
                formatter={(v: number, _n, p) => [fmtCurrency(v), `${p.payload.count} asset${p.payload.count === 1 ? "" : "s"}`]}
              />
              <Bar dataKey="value" radius={[0, 3, 3, 0]} maxBarSize={26}>
                {byStrategy.map((d) => (
                  <Cell key={d.strategy} fill={STRATEGY_COLOR[d.strategy]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel className="lg:col-span-2">
          <SectionLabel index="C2">Approval Funnel</SectionLabel>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart
              data={funnelData}
              layout="vertical"
              stackOffset="expand"
              margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
            >
              <XAxis type="number" hide domain={[0, 1]} />
              <YAxis type="category" dataKey="name" hide />
              <Tooltip
                {...CHART_TOOLTIP_STYLE}
                formatter={(v: number) => fmtCurrency(v)}
              />
              <Bar dataKey="approved" stackId="a" fill={CHART_COLORS.teal} radius={[3, 0, 0, 3]} barSize={40} name="Approved" />
              <Bar dataKey="pending" stackId="a" fill={CHART_COLORS.amber} radius={[0, 3, 3, 0]} barSize={40} name="Pending" />
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-2 flex items-center justify-between font-mono text-[11px]">
            <span className="flex items-center gap-1.5 text-teal">
              <span className="h-1.5 w-1.5 rounded-full bg-teal" /> Approved · {fmtCurrency(approvedValue)}
            </span>
            <span className="flex items-center gap-1.5 text-amber">
              <span className="h-1.5 w-1.5 rounded-full bg-amber" /> Pending · {fmtCurrency(pendingValue)}
            </span>
          </div>
        </Panel>
      </div>

      <Panel>
        <SectionLabel
          index="C3"
          right={
            <Link
              href="/interventions"
              className="flex items-center gap-1 font-mono text-[11px] text-ink-faint transition-colors hover:text-amber"
            >
              Full portfolio <ArrowUpRight className="h-3 w-3" />
            </Link>
          }
        >
          Top Strategic Exposure
        </SectionLabel>
        <div className="divide-y divide-base-hair">
          {topExposure.map((a) => (
            <Link
              key={a.id}
              href={`/asset/${a.id}`}
              className="flex flex-wrap items-center justify-between gap-2 py-3 transition-colors hover:bg-base-raised/30"
            >
              <div className="min-w-0">
                <div className="truncate font-body text-[13px] text-ink">{a.name}</div>
                <div className="mt-0.5 font-mono text-[11px] text-ink-faint">
                  {a.intervention.strategyCategory} · {a.intervention.action}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="num-tab font-mono text-[13px] text-ink">{fmtCurrency(a.valueAtStake.business)}</span>
                <span
                  className={
                    a.intervention.approved
                      ? "rounded-sm border border-teal/40 bg-teal/10 px-2 py-0.5 font-mono text-[10.5px] text-teal"
                      : "rounded-sm border border-amber/40 bg-amber/10 px-2 py-0.5 font-mono text-[10.5px] text-amber"
                  }
                >
                  {a.intervention.approved ? "Approved" : "Pending"}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </Panel>
    </div>
  );
}
