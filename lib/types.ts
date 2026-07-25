export type OeeComponent = "Availability" | "Performance" | "Quality";

export type RiskLevel = "Low" | "Watch" | "Elevated" | "Critical";

export type StrategyCategory =
  | "Continue Operation"
  | "Degradation Mitigation"
  | "Planned Maintenance"
  | "Asset Renewal";

// The functional teams this platform serves. Each maps to a role-specific
// slice of the same underlying data (see lib/roles.ts for display metadata).
export type UserRole =
  | "coo"
  | "quality"
  | "production_planning"
  | "warehouse"
  | "maintenance"
  | "shop_floor";

export interface SparePartRequirement {
  sku: string;
  name: string;
  qty: number;
  unit: string;
}

export interface SixBigLoss {
  key: string;
  label: string;
  component: OeeComponent;
  hours: number;
}

export interface DowntimeCause {
  cause: string;
  hours: number;
  occurrences: number;
}

export interface HealthPoint {
  day: number; // negative = past, 0 = now, positive = forecast
  health: number; // 0-100
  band?: [number, number]; // forecast confidence band
}

export interface FailureIntelligence {
  failureMode: string;
  rootCause: string;
  confidence: number; // 0-1
  contributingFactors: string[];
  sixBigLoss: string; // key into SixBigLoss
  detectedHoursAgo: number;
}

export interface ExecutionReadiness {
  spare: boolean;
  crew: boolean;
  contractor: boolean;
  shutdownWindow: boolean;
  permit: boolean;
  budget: boolean;
}

export interface Intervention {
  strategyCategory: StrategyCategory;
  action: string;
  window: string; // human label e.g. "Next Saturday (02:00-06:00)"
  windowDate: string; // ISO date
  expectedAvailabilityRecoveryPts: number;
  expectedOeeRecoveryPts: number;
  expectedThroughputRecoveryUnits: number;
  mtbfImprovementPct: number;
  mttrReductionPct: number;
  enterpriseValue: number; // $
  executionCost: number; // $
  productionLossDuringWindow: number; // $
  delayPenaltyPerWeek: number; // $
  readiness: ExecutionReadiness;
  spareParts: SparePartRequirement[];
  utilityScore: number; // 0-100 composite
  approved: boolean;
}

export interface ValueAtStake {
  technical: number; // $
  business: number; // $
  breakdown: { label: string; value: number }[];
}

export interface OeeWaterfall {
  plannedHours: number;
  availabilityLossHours: number;
  operatingHours: number;
  performanceLossHours: number;
  netOperatingHours: number;
  qualityLossHours: number;
  fullyProductiveHours: number;
}

export interface Asset {
  id: string;
  name: string;
  type: string;
  line: string;
  plant: string;
  plannedHours: number;
  availability: number; // 0-1
  performance: number; // 0-1
  quality: number; // 0-1
  oee: number; // 0-1
  waterfall: OeeWaterfall;
  sixBigLosses: SixBigLoss[];
  downtime: DowntimeCause[];
  healthIndex: number; // 0-100 (now)
  healthHistory: HealthPoint[]; // -60..+45 days
  rulDays: number;
  rulLowDays: number;
  rulHighDays: number;
  riskScore: number; // 0-100
  riskLevel: RiskLevel;
  criticality: "Bottleneck" | "High" | "Standard";
  failure: FailureIntelligence;
  valueAtStake: ValueAtStake;
  recoveredOeePts: number;
  recoveredCapacityUnits: number;
  intervention: Intervention;
}
