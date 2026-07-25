function colorFor(value: number): string {
  if (value >= 70) return "#4FE0B3";
  if (value >= 50) return "#5FCEEA";
  if (value >= 30) return "#F0AD4E";
  return "#F35760";
}

export function HealthGauge({ value, size = 120 }: { value: number; size?: number }) {
  const stroke = 8;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, value));
  const dash = (pct / 100) * c;
  const color = colorFor(pct);

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#2C333C" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${dash} ${c - dash}`}
          strokeLinecap="round"
          style={{ transition: "stroke-dasharray 0.6s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="num-tab font-display text-2xl font-semibold" style={{ color }}>
          {Math.round(pct)}
        </span>
        <span className="font-mono text-[9.5px] uppercase tracking-wider text-ink-faint">Health</span>
      </div>
    </div>
  );
}
