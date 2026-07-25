"use client";

import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DowntimeCause } from "@/lib/types";

export function DowntimePareto({ data }: { data: DowntimeCause[] }) {
  const total = data.reduce((s, d) => s + d.hours, 0);
  let cum = 0;
  const chartData = data.map((d) => {
    cum += d.hours;
    return {
      cause: d.cause,
      hours: Math.round(d.hours * 10) / 10,
      occurrences: d.occurrences,
      cumPct: Math.round((cum / total) * 1000) / 10,
    };
  });

  return (
    <ResponsiveContainer width="100%" height={260}>
      <ComposedChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 44 }}>
        <CartesianGrid stroke="#2C333C" vertical={false} />
        <XAxis
          dataKey="cause"
          tick={{ fill: "#78838F", fontSize: 10.5, fontFamily: "var(--font-mono)" }}
          angle={-32}
          textAnchor="end"
          interval={0}
          axisLine={{ stroke: "#3C4550" }}
          tickLine={false}
        />
        <YAxis
          yAxisId="left"
          tick={{ fill: "#78838F", fontSize: 10.5, fontFamily: "var(--font-mono)" }}
          axisLine={false}
          tickLine={false}
          label={{ value: "Hours", angle: -90, position: "insideLeft", fill: "#78838F", fontSize: 10.5 }}
        />
        <YAxis
          yAxisId="right"
          orientation="right"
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
          labelStyle={{ color: "#F1F5F8" }}
          itemStyle={{ color: "#AEB9C4" }}
        />
        <Bar yAxisId="left" dataKey="hours" fill="#F0AD4E" radius={[2, 2, 0, 0]} maxBarSize={38} />
        <Line
          yAxisId="right"
          type="monotone"
          dataKey="cumPct"
          stroke="#5FCEEA"
          strokeWidth={1.75}
          dot={{ r: 2.5, fill: "#5FCEEA" }}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
