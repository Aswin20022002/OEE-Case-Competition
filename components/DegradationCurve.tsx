"use client";

import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { HealthPoint } from "@/lib/types";

export function DegradationCurve({ history, rulDays }: { history: HealthPoint[]; rulDays: number }) {
  const data = history.map((p) => ({
    day: p.day,
    past: p.day <= 0 ? p.health : undefined,
    forecast: p.day >= 0 ? p.health : undefined,
    bandLow: p.band ? p.band[0] : undefined,
    bandHigh: p.band ? p.band[1] - (p.band ? p.band[0] : 0) : undefined,
  }));

  return (
    <ResponsiveContainer width="100%" height={240}>
      <ComposedChart data={data} margin={{ top: 8, right: 12, left: -18, bottom: 4 }}>
        <CartesianGrid stroke="#2C333C" vertical={false} />
        <XAxis
          dataKey="day"
          tick={{ fill: "#78838F", fontSize: 10.5, fontFamily: "var(--font-mono)" }}
          axisLine={{ stroke: "#3C4550" }}
          tickLine={false}
          tickFormatter={(v) => (v === 0 ? "Today" : v > 0 ? `+${v}d` : `${v}d`)}
        />
        <YAxis
          domain={[0, 100]}
          tick={{ fill: "#78838F", fontSize: 10.5, fontFamily: "var(--font-mono)" }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          contentStyle={{
            background: "#1E252D",
            border: "1px solid #3C4550",
            borderRadius: 4,
            fontSize: 12,
            fontFamily: "var(--font-mono)",
          }}
          labelFormatter={(v) => (v === 0 ? "Today" : v > 0 ? `+${v} days` : `${v} days`)}
          labelStyle={{ color: "#F1F5F8" }}
          itemStyle={{ color: "#AEB9C4" }}
        />
        <ReferenceLine x={0} stroke="#5FCEEA" strokeDasharray="3 3" />
        <ReferenceLine y={22} stroke="#F35760" strokeDasharray="2 4" strokeOpacity={0.6} />
        <ReferenceLine x={rulDays} stroke="#F35760" strokeOpacity={0.35} />
        <Area
          dataKey="bandLow"
          stackId="band"
          stroke="none"
          fill="transparent"
          isAnimationActive={false}
        />
        <Area
          dataKey="bandHigh"
          stackId="band"
          stroke="none"
          fill="#F0AD4E"
          fillOpacity={0.12}
          isAnimationActive={false}
        />
        <Line dataKey="past" stroke="#4FE0B3" strokeWidth={2} dot={false} isAnimationActive={false} />
        <Line
          dataKey="forecast"
          stroke="#F0AD4E"
          strokeWidth={2}
          strokeDasharray="5 3"
          dot={false}
          isAnimationActive={false}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
