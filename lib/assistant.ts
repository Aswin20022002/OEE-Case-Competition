import type { Asset } from "./types";
import { fmtCurrency, fmtPct } from "./format";

export interface FleetKpi {
  avgOee: number;
  avgAvailability: number;
  avgPerformance: number;
  avgQuality: number;
  atRisk: number;
  totalAssets: number;
  totalValueAtStake: number;
  recoverableValue: number;
  approvedCount: number;
}

function findAsset(text: string, assets: Asset[]): Asset | undefined {
  const lower = text.toLowerCase();
  const byId = assets.find((a) => lower.includes(a.id.toLowerCase()));
  if (byId) return byId;
  const byFullName = assets.find((a) => lower.includes(a.name.toLowerCase()));
  if (byFullName) return byFullName;
  // Fall back to matching a distinctive token from the asset's name, e.g.
  // "press-01", "cnc-11", "furnace" from "Press-01 · 800T Stamping Press".
  for (const a of assets) {
    const tokens = a.name
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 4);
    if (tokens.some((t) => lower.includes(t))) return a;
  }
  return undefined;
}

export function answerFleetQuestion(question: string, assets: Asset[], kpi: FleetKpi): string {
  const q = question.toLowerCase().trim();
  if (!q) return "Ask me about a specific asset, or about the fleet as a whole.";

  const asset = findAsset(q, assets);

  if (asset) {
    if (/\brul\b|remaining|useful life/.test(q)) {
      return `${asset.name} has an estimated Remaining Useful Life of ${asset.rulDays} days (likely range ${asset.rulLowDays}\u2013${asset.rulHighDays}d). Health index is ${asset.healthIndex}/100.`;
    }
    if (/root cause|why|cause(?!.*loss)/.test(q)) {
      const lossLabel = asset.sixBigLosses.find((l) => l.key === asset.failure.sixBigLoss)?.label;
      return `${asset.name}: most probable root cause is ${asset.failure.rootCause.toLowerCase()}, showing up as "${asset.failure.failureMode}" with ${Math.round(asset.failure.confidence * 100)}% confidence${lossLabel ? ` \u2014 classified under ${lossLabel}` : ""}.`;
    }
    if (/risk/.test(q)) {
      return `${asset.name} is at ${asset.riskLevel} risk (score ${asset.riskScore}/100).`;
    }
    if (/value|stake|worth|rupee|₹|money/.test(q)) {
      return `${asset.name} carries ${fmtCurrency(asset.valueAtStake.business)} in business value at stake (technical exposure ${fmtCurrency(asset.valueAtStake.technical)}). The recommended action alone recovers ${fmtCurrency(asset.intervention.enterpriseValue)}.`;
    }
    if (/recommend|action|interven|fix|schedule|do about/.test(q)) {
      return `Recommended for ${asset.name}: ${asset.intervention.action} (${asset.intervention.strategyCategory}), targeted for ${asset.intervention.window}. Expected +${asset.intervention.expectedOeeRecoveryPts.toFixed(1)} pts OEE recovery \u2014 utility score ${asset.intervention.utilityScore}/100.`;
    }
    if (/oee|availability|performance|quality/.test(q)) {
      return `${asset.name} OEE is ${fmtPct(asset.oee)} (Availability ${fmtPct(asset.availability, 0)} \u00b7 Performance ${fmtPct(asset.performance, 0)} \u00b7 Quality ${fmtPct(asset.quality, 0)}).`;
    }
    return `${asset.name}: OEE ${fmtPct(asset.oee)}, Health ${asset.healthIndex}/100, ${asset.riskLevel} risk, ${fmtCurrency(asset.valueAtStake.business)} value at stake. Ask about its RUL, root cause, or recommended action for more.`;
  }

  if (/fleet oee|overall oee|plant oee|average oee/.test(q)) {
    return `Fleet OEE is ${fmtPct(kpi.avgOee)} across ${kpi.totalAssets} assets (Availability ${(kpi.avgAvailability * 100).toFixed(0)}% \u00b7 Performance ${(kpi.avgPerformance * 100).toFixed(0)}% \u00b7 Quality ${(kpi.avgQuality * 100).toFixed(0)}%).`;
  }
  if (/at risk|critical/.test(q)) {
    const names = assets.filter((a) => a.riskLevel === "Critical").map((a) => a.name);
    return `${kpi.atRisk} of ${kpi.totalAssets} assets are Elevated or Critical risk.${names.length ? ` Critical: ${names.join(", ")}.` : ""}`;
  }
  if (/value at stake|recoverable|total value/.test(q)) {
    return `Total enterprise value at stake is ${fmtCurrency(kpi.totalValueAtStake)}, of which ${fmtCurrency(kpi.recoverableValue)} is recoverable through the ranked intervention plan.`;
  }
  if (/top|worst|priorit|most urgent/.test(q)) {
    const top = [...assets].sort((a, b) => b.intervention.utilityScore - a.intervention.utilityScore)[0];
    return top
      ? `Top priority is ${top.name} \u2014 ${top.intervention.action}, utility score ${top.intervention.utilityScore}/100, recovering ${fmtCurrency(top.intervention.enterpriseValue)}.`
      : "No assets in the fleet yet.";
  }
  if (/how many|count/.test(q)) {
    return `There are ${kpi.totalAssets} assets in the fleet, ${kpi.atRisk} of which are Elevated or Critical risk.`;
  }

  return 'I can answer questions about a specific asset (just name it), the fleet OEE, at-risk assets, value at stake, or the top-priority intervention. Try "Why is Press-01 at risk?" or "What\'s the fleet OEE?"';
}
