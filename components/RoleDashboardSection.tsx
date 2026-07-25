"use client";

import type { Asset } from "@/lib/types";
import { useRole } from "./RoleProvider";
import { RoleSwitcher } from "./RoleSwitcher";
import { RolePanel } from "./RolePanel";

export function RoleDashboardSection({ assets }: { assets: Asset[] }) {
  const { role, hydrated } = useRole();

  return (
    <div className="space-y-4">
      <RoleSwitcher />
      {hydrated && role && <RolePanel role={role} assets={assets} />}
    </div>
  );
}
