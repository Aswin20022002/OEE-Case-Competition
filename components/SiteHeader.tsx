"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { Activity, Menu, X } from "lucide-react";
import { getAssets, getFleetKpis } from "@/lib/data";
import { useLiveInterventionStats } from "@/lib/live-stats";

const NAV = [
  { href: "/", label: "Fleet Overview" },
  { href: "/interventions", label: "Intervention Portfolio" },
  { href: "/pipeline", label: "How It Works" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const kpi = getFleetKpis();
  const assets = getAssets();
  const { approvedCount } = useLiveInterventionStats(assets);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-base-border bg-base/85 backdrop-blur">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-6 px-6 py-3.5">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2.5" onClick={() => setMobileOpen(false)}>
            <span className="flex h-7 w-7 items-center justify-center rounded-sm border border-amber/40 bg-amber/10">
              <Activity className="h-4 w-4 text-amber" strokeWidth={2.25} />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-[13px] font-semibold tracking-tight text-ink">
                OEE&nbsp;Digital&nbsp;Twin
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-faint">
                {assets[0]?.plant ?? "Plant"} · Predictive Maintenance
              </span>
            </span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {NAV.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={clsx(
                    "rounded-sm px-3 py-1.5 font-body text-[13px] transition-colors",
                    active
                      ? "bg-base-raised text-ink"
                      : "text-ink-dim hover:bg-base-raised/60 hover:text-ink",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="hidden items-center gap-4 font-mono text-[11px] text-ink-faint sm:flex">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 animate-pulseDot rounded-full bg-teal" />
            Live monitoring
          </span>
          <span className="text-base-hair">|</span>
          <span>
            Fleet OEE <span className="text-ink">{(kpi.avgOee * 100).toFixed(1)}%</span>
          </span>
          <span className="text-base-hair">|</span>
          <span>
            At risk <span className="text-amber">{kpi.atRisk}</span>/{kpi.totalAssets}
          </span>
          <span className="text-base-hair">|</span>
          <span>
            Approved <span className="text-teal">{approvedCount}</span>/{assets.length}
          </span>
        </div>
        <button
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          className="flex h-8 w-8 items-center justify-center rounded-sm border border-base-border text-ink-dim transition-colors hover:text-ink md:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-base-border px-6 py-3 md:hidden">
          <nav className="flex flex-col gap-1">
            {NAV.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={clsx(
                    "rounded-sm px-3 py-2 font-body text-[13.5px] transition-colors",
                    active
                      ? "bg-base-raised text-ink"
                      : "text-ink-dim hover:bg-base-raised/60 hover:text-ink",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-base-hair pt-3 font-mono text-[11px] text-ink-faint">
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 animate-pulseDot rounded-full bg-teal" />
              Live monitoring
            </span>
            <span>
              Fleet OEE <span className="text-ink">{(kpi.avgOee * 100).toFixed(1)}%</span>
            </span>
            <span>
              At risk <span className="text-amber">{kpi.atRisk}</span>/{kpi.totalAssets}
            </span>
            <span>
              Approved <span className="text-teal">{approvedCount}</span>/{assets.length}
            </span>
          </div>
        </div>
      )}
    </header>
  );
}
