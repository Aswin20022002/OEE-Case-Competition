import clsx from "clsx";
import { Boxes, PackageCheck, PackageX } from "lucide-react";
import { getSparesDemand } from "@/lib/data";
import { fmtNum } from "@/lib/format";
import { KpiStat } from "../KpiStat";
import { Panel, SectionLabel } from "../ui";

export function WarehousePanel() {
  const demand = getSparesDemand();
  const short = demand.filter((d) => d.shortfall > 0);
  const totalUnitsShort = short.reduce((s, d) => s + d.shortfall, 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3">
        <KpiStat label="SKUs required" value={`${demand.length}`} icon={Boxes} />
        <KpiStat
          label="SKUs short of stock"
          value={`${short.length}`}
          sub={`${fmtNum(totalUnitsShort)} units to procure`}
          icon={PackageX}
          tone={short.length > 0 ? "red" : "teal"}
        />
        <KpiStat
          label="SKUs fully covered"
          value={`${demand.length - short.length} / ${demand.length}`}
          icon={PackageCheck}
          tone="teal"
        />
      </div>

      <Panel bleed>
        <div className="border-b border-base-hair p-5 pb-4">
          <SectionLabel index="W1">Spares Required Across Open Interventions</SectionLabel>
          {demand.length === 0 && (
            <p className="-mt-2 font-body text-[13px] text-ink-dim">
              No open intervention currently draws on physical spares.
            </p>
          )}
        </div>
        {demand.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left">
              <thead>
                <tr className="border-b border-base-border font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-faint">
                  <th className="px-5 py-3 font-medium">Part</th>
                  <th className="px-4 py-3 font-medium">Required</th>
                  <th className="px-4 py-3 font-medium">In Stock</th>
                  <th className="px-4 py-3 font-medium">Shortfall</th>
                  <th className="px-4 py-3 font-medium">Lead Time</th>
                  <th className="px-4 py-3 font-medium">Required For</th>
                </tr>
              </thead>
              <tbody>
                {demand.map((d, i) => (
                  <tr key={d.sku} className={clsx("border-b border-base-hair last:border-0", i % 2 === 1 && "bg-base-raised/20")}>
                    <td className="px-5 py-3">
                      <div className="font-body text-[13px] text-ink">{d.name}</div>
                      <div className="font-mono text-[10.5px] text-ink-faint">{d.sku}</div>
                    </td>
                    <td className="num-tab px-4 py-3 font-mono text-[13px] text-ink-dim">
                      {d.qtyRequired} {d.unit}
                    </td>
                    <td className="num-tab px-4 py-3 font-mono text-[13px] text-ink-dim">{d.stockOnHand}</td>
                    <td className="num-tab px-4 py-3 font-mono text-[13px]">
                      {d.shortfall > 0 ? (
                        <span className="rounded-sm border border-red/30 bg-red/10 px-2 py-0.5 text-red">
                          {d.shortfall} short
                        </span>
                      ) : (
                        <span className="text-teal">Covered</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-[12px] text-ink-faint">{d.leadTimeDays}d</td>
                    <td className="px-4 py-3 font-mono text-[11.5px] text-ink-faint">
                      {d.requiredFor.map((r) => r.assetName.split(" · ")[0]).join(", ")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
