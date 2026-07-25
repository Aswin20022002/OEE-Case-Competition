import { Briefcase, Boxes, CalendarClock, HardHat, ShieldCheck, Wrench } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { UserRole } from "./types";

export interface RoleMeta {
  id: UserRole;
  label: string;
  shortLabel: string;
  description: string;
  icon: LucideIcon;
  accent: "amber" | "teal" | "cyan" | "red";
}

export const ROLES: RoleMeta[] = [
  {
    id: "coo",
    label: "Chief Operating Officer",
    shortLabel: "COO",
    description: "Enterprise value at stake, approval status and strategic exposure across the fleet.",
    icon: Briefcase,
    accent: "amber",
  },
  {
    id: "quality",
    label: "Quality Control Team",
    shortLabel: "Quality Control",
    description: "Quality-loss hours, defect-driven assets and the OEE quality component by line.",
    icon: ShieldCheck,
    accent: "cyan",
  },
  {
    id: "production_planning",
    label: "Production Planning Team",
    shortLabel: "Production Planning",
    description: "Upcoming maintenance windows, shutdown coordination and throughput at risk.",
    icon: CalendarClock,
    accent: "teal",
  },
  {
    id: "warehouse",
    label: "Warehouse Management",
    shortLabel: "Warehouse",
    description: "Spare parts required across the intervention portfolio, stock on hand and shortfalls.",
    icon: Boxes,
    accent: "amber",
  },
  {
    id: "maintenance",
    label: "Maintenance Control Team",
    shortLabel: "Maintenance",
    description: "Execution readiness \u2014 crew, contractor, permit and budget status \u2014 for every open action.",
    icon: Wrench,
    accent: "teal",
  },
  {
    id: "shop_floor",
    label: "Shop Floor / Shift Operations",
    shortLabel: "Shop Floor",
    description: "What needs attention this shift: at-risk assets and the actions due right now.",
    icon: HardHat,
    accent: "cyan",
  },
];

export function getRoleMeta(id: UserRole | null | undefined): RoleMeta | undefined {
  return ROLES.find((r) => r.id === id);
}
