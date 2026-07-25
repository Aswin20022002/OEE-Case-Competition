import type { Asset, UserRole } from "@/lib/types";
import { getRoleMeta } from "@/lib/roles";
import { CooPanel } from "./roles/CooPanel";
import { QualityPanel } from "./roles/QualityPanel";
import { ProductionPlanningPanel } from "./roles/ProductionPlanningPanel";
import { WarehousePanel } from "./roles/WarehousePanel";
import { MaintenancePanel } from "./roles/MaintenancePanel";
import { ShopFloorPanel } from "./roles/ShopFloorPanel";

export function RolePanel({ role, assets }: { role: UserRole; assets: Asset[] }) {
  const meta = getRoleMeta(role);

  return (
    <div className="animate-rise space-y-4">
      <div className="flex items-center gap-2">
        {meta && <meta.icon className="h-4 w-4 text-ink-faint" strokeWidth={2.25} />}
        <h2 className="font-display text-[15px] font-semibold text-ink">
          {meta?.label ?? "Your"} View
        </h2>
      </div>
      {role === "coo" && <CooPanel assets={assets} />}
      {role === "quality" && <QualityPanel assets={assets} />}
      {role === "production_planning" && <ProductionPlanningPanel assets={assets} />}
      {role === "warehouse" && <WarehousePanel />}
      {role === "maintenance" && <MaintenancePanel assets={assets} />}
      {role === "shop_floor" && <ShopFloorPanel assets={assets} />}
    </div>
  );
}
