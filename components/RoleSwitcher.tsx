"use client";

import { useState } from "react";
import clsx from "clsx";
import { Repeat, X } from "lucide-react";
import { ROLES, getRoleMeta } from "@/lib/roles";
import { useRole } from "./RoleProvider";
import { Panel, SectionLabel } from "./ui";

const ACCENT_CLASSES: Record<string, { border: string; bg: string; text: string }> = {
  amber: { border: "hover:border-amber/40", bg: "bg-amber/10", text: "text-amber" },
  teal: { border: "hover:border-teal/40", bg: "bg-teal/10", text: "text-teal" },
  cyan: { border: "hover:border-cyan/40", bg: "bg-cyan/10", text: "text-cyan" },
  red: { border: "hover:border-red/40", bg: "bg-red/10", text: "text-red" },
};

export function RoleSwitcher() {
  const { role, setRole, hydrated } = useRole();
  const [picking, setPicking] = useState(false);

  // Avoid a flash of the picker before localStorage has been read.
  if (!hydrated) return <div className="h-[52px]" />;

  const active = getRoleMeta(role);

  if (active && !picking) {
    const accent = ACCENT_CLASSES[active.accent];
    return (
      <button
        onClick={() => setPicking(true)}
        className={clsx(
          "flex w-full items-center justify-between gap-3 rounded-md border border-base-border bg-base-panel px-4 py-3 text-left shadow-panel transition-colors",
          accent.border,
        )}
      >
        <div className="flex items-center gap-3">
          <span className={clsx("flex h-8 w-8 items-center justify-center rounded-sm", accent.bg)}>
            <active.icon className={clsx("h-4 w-4", accent.text)} strokeWidth={2.25} />
          </span>
          <div>
            <div className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink-faint">Viewing as</div>
            <div className="font-body text-[13.5px] font-medium text-ink">{active.label}</div>
          </div>
        </div>
        <span className="flex items-center gap-1.5 font-mono text-[11px] text-ink-faint">
          <Repeat className="h-3.5 w-3.5" /> Switch team
        </span>
      </button>
    );
  }

  return (
    <Panel>
      <SectionLabel
        index="00"
        right={
          active && (
            <button
              onClick={() => setPicking(false)}
              aria-label="Close team picker"
              className="flex h-6 w-6 items-center justify-center rounded-sm text-ink-faint transition-colors hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )
        }
      >
        Which team are you on?
      </SectionLabel>
      <p className="mb-4 -mt-1 font-body text-[13px] text-ink-dim">
        Pick a team to layer their specific work-to-do on top of the fleet dashboard below. This is remembered on
        this device, and you can switch anytime.
      </p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ROLES.map((r) => {
          const accent = ACCENT_CLASSES[r.accent];
          const isActive = r.id === role;
          return (
            <button
              key={r.id}
              onClick={() => {
                setRole(r.id);
                setPicking(false);
              }}
              className={clsx(
                "flex flex-col gap-2.5 rounded-md border p-4 text-left transition-colors",
                isActive ? clsx("border-base-border", accent.bg) : "border-base-hair bg-base-raised/30",
                accent.border,
              )}
            >
              <span className={clsx("flex h-8 w-8 items-center justify-center rounded-sm", accent.bg)}>
                <r.icon className={clsx("h-4 w-4", accent.text)} strokeWidth={2.25} />
              </span>
              <div>
                <div className="font-body text-[13.5px] font-medium text-ink">{r.label}</div>
                <div className="mt-1 font-body text-[12px] leading-snug text-ink-faint">{r.description}</div>
              </div>
            </button>
          );
        })}
      </div>
    </Panel>
  );
}
