"use client";

import { useMemo, useState } from "react";
import type { Asset } from "@/lib/types";
import { fmtHours, fmtPct } from "@/lib/format";

interface Node {
  key: string;
  label: string;
  hours: number;
  color: string;
}

interface Positioned extends Node {
  y0: number;
  y1: number;
}

const COLORS = {
  availability: "#F35760",
  performance: "#F0AD4E",
  quality: "#5FCEEA",
  productive: "#4FE0B3",
  plan: "#4A5560",
};

function layoutColumn(nodes: Node[], plotHeight: number, gap: number, plannedHours: number): Positioned[] {
  const totalGap = gap * (nodes.length - 1);
  const scale = (plotHeight - totalGap) / plannedHours;
  let y = 0;
  return nodes.map((n) => {
    const h = n.hours * scale;
    const pos: Positioned = { ...n, y0: y, y1: y + h };
    y += h + gap;
    return pos;
  });
}

function subdivide(parent: Positioned, children: Node[]): Positioned[] {
  const totalHours = children.reduce((s, c) => s + c.hours, 0) || 1;
  const scale = (parent.y1 - parent.y0) / totalHours;
  let y = parent.y0;
  return children.map((c) => {
    const h = c.hours * scale;
    const pos: Positioned = { ...c, y0: y, y1: y + h };
    y += h;
    return pos;
  });
}

function ribbon(srcX: number, srcY0: number, srcY1: number, tgtX: number, tgtY0: number, tgtY1: number): string {
  const mid = (srcX + tgtX) / 2;
  return `M${srcX},${srcY0} C${mid},${srcY0} ${mid},${tgtY0} ${tgtX},${tgtY0} L${tgtX},${tgtY1} C${mid},${tgtY1} ${mid},${srcY1} ${srcX},${srcY1} Z`;
}

export function OeeLossTree({ asset }: { asset: Asset }) {
  const [hover, setHover] = useState<string | null>(null);
  const wf = asset.waterfall;
  const W = 960;
  const H = 480;
  const padTop = 14;
  const plotH = H - padTop * 2;
  const colX0 = 8;
  const colW = 168;
  const colX1 = 424;
  const colX2 = 792;

  const { l0, l1, l2, ribbons1, ribbons2 } = useMemo(() => {
    const l1nodes: Node[] = [
      { key: "avail", label: "Availability Loss", hours: wf.availabilityLossHours, color: COLORS.availability },
      { key: "perf", label: "Performance Loss", hours: wf.performanceLossHours, color: COLORS.performance },
      { key: "qual", label: "Quality Loss", hours: wf.qualityLossHours, color: COLORS.quality },
      { key: "prod", label: "Fully Productive Time", hours: wf.fullyProductiveHours, color: COLORS.productive },
    ];
    const gap1 = 10;
    const l1 = layoutColumn(l1nodes, plotH, gap1, wf.plannedHours);

    // L0: single plan block, subdivided in the same order (no gaps -> continuous ribbon source)
    const l0Full: Positioned = { key: "plan", label: "Planned Production Time", hours: wf.plannedHours, color: COLORS.plan, y0: 0, y1: plotH };
    const l0 = subdivide(l0Full, l1nodes);

    const lossKids: Record<string, Node[]> = {
      avail: asset.sixBigLosses
        .filter((l) => l.component === "Availability")
        .map((l) => ({ key: l.key, label: l.label, hours: l.hours, color: COLORS.availability })),
      perf: asset.sixBigLosses
        .filter((l) => l.component === "Performance")
        .map((l) => ({ key: l.key, label: l.label, hours: l.hours, color: COLORS.performance })),
      qual: asset.sixBigLosses
        .filter((l) => l.component === "Quality")
        .map((l) => ({ key: l.key, label: l.label, hours: l.hours, color: COLORS.quality })),
      prod: [{ key: "fully_productive", label: "Fully Productive Time", hours: wf.fullyProductiveHours, color: COLORS.productive }],
    };

    const l2: Positioned[] = [];
    const ribbons1: { d: string; color: string; key: string; parent: string }[] = [];
    const ribbons2: { d: string; color: string; key: string; parent: string }[] = [];

    l1.forEach((node, i) => {
      ribbons1.push({
        d: ribbon(colX0 + colW, l0[i].y0, l0[i].y1, colX1, node.y0, node.y1),
        color: node.color,
        key: node.key,
        parent: node.key,
      });
      const kids = subdivide(node, lossKids[node.key]);
      kids.forEach((k) => {
        l2.push(k);
        ribbons2.push({
          d: ribbon(colX1 + colW, node.y0 + (k.y0 - node.y0), node.y0 + (k.y1 - node.y0), colX2, k.y0, k.y1),
          color: k.color,
          key: k.key,
          parent: node.key,
        });
      });
    });

    return { l0, l1, l2, ribbons1, ribbons2 };
  }, [asset, wf, plotH]);

  const activeGroup = hover ? l1.find((n) => n.key === hover)?.key ?? hover : null;

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="OEE loss tree">
        <g transform={`translate(0 ${padTop})`}>
          {/* L0 -> L1 ribbons */}
          {ribbons1.map((r) => (
            <path
              key={r.key}
              d={r.d}
              fill={r.color}
              opacity={hover && activeGroup !== r.key ? 0.08 : 0.22}
              className="transition-opacity duration-150"
            />
          ))}
          {/* L1 -> L2 ribbons */}
          {ribbons2.map((r, i) => (
            <path
              key={r.key + i}
              d={r.d}
              fill={r.color}
              opacity={hover && activeGroup !== r.parent ? 0.06 : 0.32}
              className="transition-opacity duration-150"
            />
          ))}

          {/* L0 node */}
          <rect x={colX0} y={0} width={colW} height={plotH} rx={2} fill="#2C333C" stroke="#3C4550" />
          <text x={colX0 + colW / 2} y={plotH / 2 - 8} textAnchor="middle" className="fill-ink font-display text-[13px] font-medium">
            Planned
          </text>
          <text x={colX0 + colW / 2} y={plotH / 2 + 10} textAnchor="middle" className="fill-ink-dim font-mono text-[11px]">
            {fmtHours(wf.plannedHours)}
          </text>

          {/* L1 nodes */}
          {l1.map((n) => (
            <g
              key={n.key}
              onMouseEnter={() => setHover(n.key)}
              onMouseLeave={() => setHover(null)}
              className="cursor-pointer"
            >
              <rect
                x={colX1}
                y={n.y0}
                width={colW}
                height={Math.max(1, n.y1 - n.y0)}
                rx={2}
                fill={n.color}
                opacity={hover && activeGroup !== n.key ? 0.35 : 0.85}
                className="transition-opacity duration-150"
              />
              {n.y1 - n.y0 > 22 && (
                <>
                  <text x={colX1 + 8} y={n.y0 + 15} className="fill-[#0A0D10] font-display text-[11.5px] font-semibold">
                    {n.label}
                  </text>
                  <text x={colX1 + 8} y={n.y0 + 29} className="fill-[#0A0D10]/80 font-mono text-[10px]">
                    {fmtHours(n.hours)} · {fmtPct(n.hours / wf.plannedHours)}
                  </text>
                </>
              )}
            </g>
          ))}

          {/* L2 leaf nodes */}
          {l2.map((n) => (
            <g key={n.key}>
              <rect
                x={colX2}
                y={n.y0}
                width={colW}
                height={Math.max(1, n.y1 - n.y0)}
                rx={2}
                fill={n.color}
                opacity={hover && activeGroup !== ribbons2.find((r) => r.key === n.key)?.parent ? 0.15 : 0.6}
                stroke="#0A0D10"
                strokeOpacity={0.3}
                className="transition-opacity duration-150"
              />
              {n.y1 - n.y0 > 16 && (
                <text
                  x={colX2 + 8}
                  y={(n.y0 + n.y1) / 2 + 4}
                  className="fill-ink font-mono text-[10.5px]"
                >
                  {n.label} · {fmtHours(n.hours)}
                </text>
              )}
            </g>
          ))}
        </g>
      </svg>
      <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1.5 font-mono text-[11px] text-ink-faint">
        <LegendDot color={COLORS.availability} label="Availability loss" />
        <LegendDot color={COLORS.performance} label="Performance loss" />
        <LegendDot color={COLORS.quality} label="Quality loss" />
        <LegendDot color={COLORS.productive} label="Fully productive" />
        <span className="ml-auto text-ink-faint/70">Hover a stage to trace its Six Big Loss contributors →</span>
      </div>
    </div>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="h-2 w-2 rounded-sm" style={{ background: color }} />
      {label}
    </span>
  );
}
