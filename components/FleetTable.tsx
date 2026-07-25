import Link from "next/link";
import clsx from "clsx";
import { ArrowUpRight } from "lucide-react";
import type { Asset } from "@/lib/types";
import { fmtPct, fmtCurrency } from "@/lib/format";
import { RiskPill } from "./ui";

function HealthBar({ value }: { value: number }) {
  const color = value >= 70 ? "bg-teal" : value >= 50 ? "bg-cyan" : value >= 30 ? "bg-amber" : "bg-red";
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-base-hair">
        <div className={clsx("h-full rounded-full", color)} style={{ width: `${value}%` }} />
      </div>
      <span className="num-tab font-mono text-xs text-ink-dim">{value}</span>
    </div>
  );
}

export function FleetTable({ assets }: { assets: Asset[] }) {
  return (
    <div className="overflow-x-auto rounded-md border border-base-border bg-base-panel shadow-panel">
      <table className="w-full min-w-[920px] border-collapse text-left">
        <thead>
          <tr className="border-b border-base-border font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-faint">
            <th className="px-4 py-3 font-medium">Asset</th>
            <th className="px-4 py-3 font-medium">Line</th>
            <th className="px-4 py-3 font-medium">OEE</th>
            <th className="px-4 py-3 font-medium">Health Index</th>
            <th className="px-4 py-3 font-medium">RUL</th>
            <th className="px-4 py-3 font-medium">Risk</th>
            <th className="px-4 py-3 font-medium">Value at Stake</th>
            <th className="px-4 py-3 font-medium"></th>
          </tr>
        </thead>
        <tbody>
          {assets.map((a, i) => (
            <tr
              key={a.id}
              className={clsx(
                "border-b border-base-hair transition-colors last:border-0 hover:bg-base-raised/60",
              )}
              style={{ animationDelay: `${i * 35}ms` }}
            >
              <td className="px-4 py-3">
                <Link href={`/asset/${a.id}`} className="group flex flex-col">
                  <span className="font-body text-[13.5px] font-medium text-ink group-hover:text-amber">
                    {a.name}
                  </span>
                  <span className="font-mono text-[10.5px] text-ink-faint">
                    {a.criticality === "Bottleneck" ? "★ Bottleneck asset" : a.type}
                  </span>
                </Link>
              </td>
              <td className="px-4 py-3 font-mono text-xs text-ink-dim">{a.line}</td>
              <td className="px-4 py-3">
                <span className="num-tab font-mono text-[13px] text-ink">{fmtPct(a.oee)}</span>
              </td>
              <td className="px-4 py-3">
                <HealthBar value={a.healthIndex} />
              </td>
              <td className="px-4 py-3">
                <span className="num-tab font-mono text-xs text-ink-dim">{a.rulDays}d</span>
              </td>
              <td className="px-4 py-3">
                <RiskPill level={a.riskLevel} />
              </td>
              <td className="px-4 py-3">
                <span className="num-tab font-mono text-xs text-ink-dim">{fmtCurrency(a.valueAtStake.business)}</span>
              </td>
              <td className="px-4 py-3 text-right">
                <Link
                  href={`/asset/${a.id}`}
                  className="inline-flex items-center gap-1 font-mono text-[11px] text-ink-faint transition-colors hover:text-amber"
                >
                  Open twin <ArrowUpRight className="h-3 w-3" />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
