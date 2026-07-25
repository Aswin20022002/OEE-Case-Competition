import { ListChecks, Wrench } from "lucide-react";
import { getPortfolio } from "@/lib/data";
import { fmtCurrency } from "@/lib/format";
import { KpiStat } from "@/components/KpiStat";
import { PortfolioTable } from "@/components/PortfolioTable";
import { ApprovedCountKpi, RecoverableValueKpi } from "@/components/LiveKpis";
import { SectionLabel } from "@/components/ui";

export default function InterventionsPage() {
  const portfolio = getPortfolio();
  const totalCost = portfolio.reduce((s, a) => s + a.intervention.executionCost, 0);

  return (
    <div className="space-y-8">
      <div className="animate-rise">
        <div className="mb-1 font-mono text-[11px] uppercase tracking-[0.16em] text-amber/80">
          Enterprise Intervention Portfolio Optimization
        </div>
        <h1 className="font-display text-[26px] font-semibold text-ink">Intervention Portfolio</h1>
        <p className="mt-1.5 max-w-2xl font-body text-[13.5px] text-ink-dim">
          Ranked by Utility Score, calculated as <span className="text-ink-dim">Enterprise Value-at-Stake +
          Performance</span> Recovery minus Execution Cost, Production Loss and Delay Penalty, gated by Execution
          Readiness. Click a row to see the full decision hierarchy, or approve directly from the Status column.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-4">
        <KpiStat label="Candidate interventions" value={`${portfolio.length}`} sub="Across active fleet" icon={ListChecks} />
        <ApprovedCountKpi assets={portfolio} />
        <RecoverableValueKpi assets={portfolio} />
        <KpiStat label="Total execution cost" value={fmtCurrency(totalCost)} sub="Labor, parts, contractor" icon={Wrench} />
      </div>

      <div>
        <SectionLabel index="01">Ranked Portfolio</SectionLabel>
        <PortfolioTable assets={portfolio} />
      </div>
    </div>
  );
}
