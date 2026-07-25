import { fmtCurrency } from "@/lib/format";
import type { ValueAtStake } from "@/lib/types";

export function ValueAtStakeBars({ vas }: { vas: ValueAtStake }) {
  const max = Math.max(...vas.breakdown.map((b) => b.value));
  return (
    <div className="space-y-3">
      {vas.breakdown.map((b) => (
        <div key={b.label}>
          <div className="mb-1 flex items-center justify-between">
            <span className="font-body text-[12.5px] text-ink-dim">{b.label}</span>
            <span className="num-tab font-mono text-[12px] text-ink">{fmtCurrency(b.value)}</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-base-hair">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber/70 to-amber"
              style={{ width: `${(b.value / max) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
