import clsx from "clsx";
import type { LucideIcon } from "lucide-react";

export function KpiStat({
  label,
  value,
  sub,
  icon: Icon,
  tone = "default",
}: {
  label: string;
  value: string;
  sub?: string;
  icon?: LucideIcon;
  tone?: "default" | "amber" | "teal" | "red";
}) {
  const toneClass = {
    default: "text-ink",
    amber: "text-amber",
    teal: "text-teal",
    red: "text-red",
  }[tone];

  return (
    <div className="relative overflow-hidden rounded-md border border-base-border bg-base-panel p-4 shadow-panel">
      <div className="flex items-start justify-between">
        <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink-faint">{label}</span>
        {Icon && <Icon className="h-3.5 w-3.5 text-ink-faint" strokeWidth={2} />}
      </div>
      <div className={clsx("num-tab mt-2 font-display text-[26px] font-semibold leading-none", toneClass)}>
        {value}
      </div>
      {sub && <div className="mt-1.5 font-mono text-[11px] text-ink-faint">{sub}</div>}
    </div>
  );
}
