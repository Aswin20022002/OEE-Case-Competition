import clsx from "clsx";
import type { RiskLevel } from "@/lib/types";

export function Panel({
  children,
  className,
  bleed = false,
}: {
  children: React.ReactNode;
  className?: string;
  bleed?: boolean;
}) {
  return (
    <div
      className={clsx(
        "rounded-md border border-base-border bg-base-panel shadow-panel",
        !bleed && "p-5",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function SectionLabel({
  index,
  children,
  right,
}: {
  index?: string;
  children: React.ReactNode;
  right?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3 border-b border-base-hair pb-3">
      <div className="flex items-center gap-2.5">
        {index && (
          <span className="font-mono text-[11px] tracking-wider text-amber/70">{index}</span>
        )}
        <h2 className="font-display text-[13px] font-medium uppercase tracking-[0.14em] text-ink-dim">
          {children}
        </h2>
      </div>
      {right}
    </div>
  );
}

const RISK_STYLES: Record<RiskLevel, string> = {
  Low: "text-teal border-teal/30 bg-teal/10",
  Watch: "text-cyan border-cyan/30 bg-cyan/10",
  Elevated: "text-amber border-amber/30 bg-amber/10",
  Critical: "text-red border-red/30 bg-red/10",
};

export function RiskPill({ level }: { level: RiskLevel }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wide",
        RISK_STYLES[level],
      )}
    >
      <span
        className={clsx(
          "h-1.5 w-1.5 rounded-full",
          level === "Critical" && "animate-pulseDot bg-red",
          level === "Elevated" && "bg-amber",
          level === "Watch" && "bg-cyan",
          level === "Low" && "bg-teal",
        )}
      />
      {level}
    </span>
  );
}

export function StatDelta({ value, suffix = "pts" }: { value: number; suffix?: string }) {
  const positive = value >= 0;
  return (
    <span className={clsx("font-mono text-xs", positive ? "text-teal" : "text-red")}>
      {positive ? "+" : ""}
      {value.toFixed(1)}
      {suffix}
    </span>
  );
}

export function Divider() {
  return <div className="h-px w-full bg-base-hair" />;
}

export function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-sm border border-base-border bg-base-raised px-1.5 py-0.5 font-mono text-[10px] text-ink-faint">
      {children}
    </span>
  );
}
