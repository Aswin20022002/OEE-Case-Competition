import { Rng } from "./rng";
import type {
  Asset,
  DowntimeCause,
  ExecutionReadiness,
  FailureIntelligence,
  HealthPoint,
  Intervention,
  OeeComponent,
  OeeWaterfall,
  RiskLevel,
  SixBigLoss,
  SparePartRequirement,
  StrategyCategory,
  ValueAtStake,
} from "./types";

// ---------------------------------------------------------------------------
// This module stands in for Layer 1-4 of the platform architecture. In a
// production deployment each function below is replaced by a call into the
// real engine (Data Acquisition -> OEE Computation -> Loss Tree -> Failure
// Detection -> Asset Health -> Prognostics -> Risk -> Value-at-Stake ->
// Intervention Portfolio). The shapes are kept 1:1 with those engine outputs
// so swapping the demo data for a live API is a data-layer change only.
// ---------------------------------------------------------------------------

export const SIX_BIG_LOSSES: {
  key: string;
  label: string;
  component: OeeComponent;
}[] = [
  { key: "breakdown", label: "Equipment Failure", component: "Availability" },
  { key: "setup", label: "Setup & Adjustment", component: "Availability" },
  { key: "minor_stops", label: "Idling & Minor Stops", component: "Performance" },
  { key: "reduced_speed", label: "Reduced Speed", component: "Performance" },
  { key: "process_defects", label: "Process Defects", component: "Quality" },
  { key: "startup", label: "Startup / Yield Loss", component: "Quality" },
];

type HealthBand = "good" | "watch" | "elevated" | "critical";

interface AssetSeed {
  id: string;
  name: string;
  type: string;
  line: string;
  criticality: Asset["criticality"];
  band: HealthBand;
  dominantLoss: string; // key into SIX_BIG_LOSSES
  downtimeCauses: string[];
  failureModes: { mode: string; rootCause: string; factors: string[] }[];
}

const PLANT = "Chakan Component Plant";

const ASSET_SEEDS: AssetSeed[] = [
  {
    id: "press-01",
    name: "Press-01 · 800T Stamping Press",
    type: "Stamping Press",
    line: "Line A · Stamping",
    criticality: "Bottleneck",
    band: "critical",
    dominantLoss: "breakdown",
    downtimeCauses: [
      "Hydraulic pressure loss",
      "Die changeover",
      "Overload sensor trip",
      "Coil feed misalignment",
      "Lubrication fault",
    ],
    failureModes: [
      {
        mode: "Hydraulic pump degradation",
        rootCause: "Progressive seal wear driving pressure instability under peak load",
        factors: ["Elevated oil temperature trend", "3 pressure-drop alarms in 72h", "Overdue seal PM"],
      },
    ],
  },
  {
    id: "press-02",
    name: "Press-02 · 500T Stamping Press",
    type: "Stamping Press",
    line: "Line A · Stamping",
    criticality: "High",
    band: "watch",
    dominantLoss: "setup",
    downtimeCauses: [
      "Die changeover",
      "Tooling alignment",
      "Sensor fault",
      "Material jam",
      "Coil loading delay",
    ],
    failureModes: [
      {
        mode: "Changeover process drift",
        rootCause: "Die-set alignment step exceeding standard cycle time",
        factors: ["SMED step-time variance rising", "Operator shift-pattern correlation"],
      },
    ],
  },
  {
    id: "weld-a3",
    name: "Weld Cell A3 · Robotic Spot Weld",
    type: "Robotic Weld Cell",
    line: "Line A · Stamping",
    criticality: "Standard",
    band: "good",
    dominantLoss: "minor_stops",
    downtimeCauses: [
      "Electrode dressing",
      "Fixture micro-stop",
      "Gripper sensor fault",
      "Weld splash cleaning",
      "Robot path fault",
    ],
    failureModes: [
      {
        mode: "Electrode tip wear",
        rootCause: "Tip dressing interval slightly short of wear curve",
        factors: ["Weld current trending upward", "Dressing frequency stable"],
      },
    ],
  },
  {
    id: "cnc-11",
    name: "CNC-11 · Turning Center",
    type: "CNC Machine",
    line: "Line B · Machining",
    criticality: "Bottleneck",
    band: "elevated",
    dominantLoss: "reduced_speed",
    downtimeCauses: [
      "Tool wear / breakage",
      "Spindle alarm",
      "Coolant system fault",
      "Program changeover",
      "Fixture misalignment",
    ],
    failureModes: [
      {
        mode: "Spindle bearing degradation",
        rootCause: "Vibration signature shifting toward bearing-fault frequency band",
        factors: ["Vibration RMS +34% vs. baseline", "Spindle temp +6°C vs. baseline", "2 thermal-limit derates"],
      },
    ],
  },
  {
    id: "cnc-14",
    name: "CNC-14 · Machining Center",
    type: "CNC Machine",
    line: "Line B · Machining",
    criticality: "High",
    band: "watch",
    dominantLoss: "reduced_speed",
    downtimeCauses: [
      "Tool wear / breakage",
      "Program changeover",
      "Coolant system fault",
      "Chip conveyor jam",
      "Fixture misalignment",
    ],
    failureModes: [
      {
        mode: "Feed-rate derating",
        rootCause: "Servo load creeping above nominal on finishing pass",
        factors: ["Servo load trend +11%", "Tool life consumption uneven across batch"],
      },
    ],
  },
  {
    id: "furnace-01",
    name: "Induction Hardening Furnace",
    type: "Heat Treatment",
    line: "Line B · Machining",
    criticality: "Standard",
    band: "good",
    dominantLoss: "process_defects",
    downtimeCauses: [
      "Coil cooling fault",
      "Temperature overshoot",
      "Quench pump fault",
      "Conveyor indexing fault",
      "Sensor drift",
    ],
    failureModes: [
      {
        mode: "Quench flow inconsistency",
        rootCause: "Quench pump output drifting below setpoint intermittently",
        factors: ["Hardness variance on QC samples", "Quench pressure trace noisy"],
      },
    ],
  },
  {
    id: "conv-c1",
    name: "Assembly Conveyor C1",
    type: "Conveyor System",
    line: "Line C · Assembly & Pack",
    criticality: "Bottleneck",
    band: "elevated",
    dominantLoss: "minor_stops",
    downtimeCauses: [
      "Chain misalignment",
      "Photo-eye sensor fault",
      "Motor overload trip",
      "Product jam",
      "Indexing fault",
    ],
    failureModes: [
      {
        mode: "Drive chain wear",
        rootCause: "Chain elongation beyond tolerance causing intermittent mistracking",
        factors: ["Micro-stop frequency +2.1x in 14 days", "Chain tension below spec at last check"],
      },
    ],
  },
  {
    id: "test-c2",
    name: "Torque & Test Rig C2",
    type: "Test Rig",
    line: "Line C · Assembly & Pack",
    criticality: "High",
    band: "watch",
    dominantLoss: "process_defects",
    downtimeCauses: [
      "Calibration drift",
      "Fixture wear",
      "Sensor fault",
      "Software fault",
      "Air supply fluctuation",
    ],
    failureModes: [
      {
        mode: "Load-cell calibration drift",
        rootCause: "Reference drift exceeding tolerance ahead of scheduled calibration",
        factors: ["Retest rate rising week-on-week", "Ambient temperature swing in cell"],
      },
    ],
  },
  {
    id: "pallet-c5",
    name: "Palletizer C5",
    type: "Palletizer",
    line: "Line C · Assembly & Pack",
    criticality: "Standard",
    band: "good",
    dominantLoss: "minor_stops",
    downtimeCauses: [
      "Wrap film fault",
      "Layer sensor fault",
      "Pallet dispenser jam",
      "Gripper misalignment",
      "Conveyor sync fault",
    ],
    failureModes: [
      {
        mode: "Layer-sensor false trips",
        rootCause: "Sensor sensitivity drifting under dust accumulation",
        factors: ["False-trip rate above baseline", "Cleaning cycle overdue by 6 days"],
      },
    ],
  },
  {
    id: "util-air01",
    name: "Utility Air Compressor",
    type: "Utility Compressor",
    line: "Utilities",
    criticality: "High",
    band: "critical",
    dominantLoss: "breakdown",
    downtimeCauses: [
      "Pressure drop",
      "Filter clogging",
      "Valve leak",
      "Cooling fan fault",
      "Moisture separator fault",
    ],
    failureModes: [
      {
        mode: "Compressor valve degradation",
        rootCause: "Discharge valve leakage reducing effective output pressure",
        factors: ["Duty cycle +18% to hold header pressure", "Discharge temp trending up", "2 low-pressure alarms"],
      },
    ],
  },
];

const BAND_RANGES: Record<
  HealthBand,
  { health: [number, number]; oee: [number, number]; risk: [number, number] }
> = {
  good: { health: [78, 92], oee: [0.74, 0.86], risk: [6, 24] },
  watch: { health: [62, 77], oee: [0.63, 0.74], risk: [25, 44] },
  elevated: { health: [44, 61], oee: [0.52, 0.63], risk: [45, 68] },
  critical: { health: [24, 40], oee: [0.38, 0.52], risk: [69, 92] },
};

function riskLevelFromScore(score: number): RiskLevel {
  if (score < 25) return "Low";
  if (score < 50) return "Watch";
  if (score < 75) return "Elevated";
  return "Critical";
}

function buildWaterfall(plannedHours: number, availability: number, performance: number, quality: number): OeeWaterfall {
  const operatingHours = plannedHours * availability;
  const availabilityLossHours = plannedHours - operatingHours;
  const netOperatingHours = operatingHours * performance;
  const performanceLossHours = operatingHours - netOperatingHours;
  const fullyProductiveHours = netOperatingHours * quality;
  const qualityLossHours = netOperatingHours - fullyProductiveHours;
  return {
    plannedHours,
    availabilityLossHours,
    operatingHours,
    performanceLossHours,
    netOperatingHours,
    qualityLossHours,
    fullyProductiveHours,
  };
}

// Splits each of the three OEE loss buckets (Availability / Performance /
// Quality) into their two constituent Six Big Losses, biasing toward the
// asset's dominant failure mode so the loss tree tells a coherent story.
function buildSixBigLosses(rng: Rng, wf: OeeWaterfall, dominant: string): SixBigLoss[] {
  const bucketHours: Record<OeeComponent, number> = {
    Availability: wf.availabilityLossHours,
    Performance: wf.performanceLossHours,
    Quality: wf.qualityLossHours,
  };
  const byComponent: Record<OeeComponent, typeof SIX_BIG_LOSSES> = {
    Availability: SIX_BIG_LOSSES.filter((l) => l.component === "Availability"),
    Performance: SIX_BIG_LOSSES.filter((l) => l.component === "Performance"),
    Quality: SIX_BIG_LOSSES.filter((l) => l.component === "Quality"),
  };
  const result: SixBigLoss[] = [];
  (Object.keys(byComponent) as OeeComponent[]).forEach((component) => {
    const pair = byComponent[component];
    const weights = pair.map((l) => (l.key === dominant ? rng.range(2.2, 3) : rng.range(0.7, 1.3)));
    const sum = weights[0] + weights[1];
    pair.forEach((l, i) => {
      result.push({
        key: l.key,
        label: l.label,
        component: l.component,
        hours: Math.round(((bucketHours[component] * weights[i]) / sum) * 10) / 10,
      });
    });
  });
  return result;
}

function buildDowntime(rng: Rng, causes: string[], availLossHours: number): DowntimeCause[] {
  const paretoShare = [0.42, 0.25, 0.16, 0.1, 0.07];
  return causes.map((cause, i) => {
    const share = paretoShare[i] * rng.range(0.85, 1.15);
    const hours = Math.round(availLossHours * share * 10) / 10;
    const avgDuration = rng.range(0.4, 1.6);
    return {
      cause,
      hours: Math.max(0.2, hours),
      occurrences: Math.max(1, Math.round(hours / avgDuration)),
    };
  }).sort((a, b) => b.hours - a.hours);
}

function buildHealthHistory(rng: Rng, currentHealth: number, band: HealthBand): {
  history: HealthPoint[];
  rulDays: number;
  rulLow: number;
  rulHigh: number;
} {
  const history: HealthPoint[] = [];
  const slopePerDay =
    band === "critical" ? rng.range(0.55, 0.9) :
    band === "elevated" ? rng.range(0.3, 0.5) :
    band === "watch" ? rng.range(0.12, 0.25) :
    rng.range(0.02, 0.08);

  const startHealth = Math.min(97, currentHealth + slopePerDay * 60 + rng.range(-3, 3));
  let h = startHealth;
  for (let day = -60; day <= 0; day++) {
    h -= slopePerDay + rng.gaussianNoise(0.9);
    h = Math.max(5, Math.min(99, h));
    history.push({ day, health: Math.round((day === 0 ? currentHealth : h) * 10) / 10 });
  }
  // recalibrate so day 0 lands exactly on currentHealth
  const offset = currentHealth - history[history.length - 1].health;
  for (const p of history) p.health = Math.round((p.health + offset * (1 - Math.abs(p.day) / 60)) * 10) / 10;

  // forward projection with widening confidence band
  const FAILURE_THRESHOLD = 22;
  let projected = currentHealth;
  let rulDays = 90;
  for (let day = 1; day <= 90; day++) {
    projected -= slopePerDay * rng.range(0.92, 1.08);
    const bandWidth = 2 + day * 0.55;
    history.push({
      day,
      health: Math.max(0, Math.round(projected * 10) / 10),
      band: [Math.max(0, projected - bandWidth), Math.min(100, projected + bandWidth)],
    });
    if (projected <= FAILURE_THRESHOLD && rulDays === 90) rulDays = day;
  }
  return {
    history: history.filter((p) => p.day >= -45 && p.day <= 60),
    rulDays,
    rulLow: Math.max(3, Math.round(rulDays * 0.72)),
    rulHigh: Math.round(rulDays * 1.35),
  };
}

function pickStrategy(band: HealthBand, rng: Rng): StrategyCategory {
  if (band === "good") return "Continue Operation";
  if (band === "watch") return "Degradation Mitigation";
  if (band === "elevated") return "Planned Maintenance";
  return rng.bool(0.72) ? "Planned Maintenance" : "Asset Renewal";
}

const ACTIONS: Record<StrategyCategory, string[]> = {
  "Continue Operation": ["Predictive Monitoring", "Increased Inspection Frequency", "Remote Diagnostics"],
  "Degradation Mitigation": ["Parameter Adjustment", "Lubrication & Cooling Optimization", "Load Reduction"],
  "Planned Maintenance": ["Predictive Maintenance Work Order", "Bearing Replacement", "Seal Replacement", "Precision Alignment"],
  "Asset Renewal": ["Critical Component Replacement", "Equipment Retrofit", "Complete Asset Replacement"],
};

const WINDOWS: Record<StrategyCategory, string[]> = {
  "Continue Operation": ["Ongoing (next review in 14 days)", "Ongoing (next review in 30 days)"],
  "Degradation Mitigation": ["This shift", "Within 48 hours"],
  "Planned Maintenance": ["Next planned shutdown (7 days)", "This Saturday (02:00–06:00)", "Next weekend window"],
  "Asset Renewal": ["Next capital window (45 days)", "Coordinated with Q3 shutdown"],
};

// ---------------------------------------------------------------------------
// Spares catalog. Stands in for a warehouse/MRO inventory feed - keyed by
// SKU so multiple interventions can point at the same physical stock. Used
// to compute Warehouse Management's "what's required, what's short" view.
// ---------------------------------------------------------------------------
export interface PartCatalogEntry {
  sku: string;
  name: string;
  unit: string;
  stockOnHand: number;
  leadTimeDays: number;
}

export const PARTS_CATALOG: Record<string, PartCatalogEntry> = {
  "brg-6205": { sku: "brg-6205", name: "Deep Groove Ball Bearing, 6205-2RS", unit: "pcs", stockOnHand: 18, leadTimeDays: 5 },
  "brg-spindle-hd": { sku: "brg-spindle-hd", name: "Heavy-Duty Spindle Bearing Kit", unit: "kit", stockOnHand: 3, leadTimeDays: 21 },
  "seal-hyd-kit": { sku: "seal-hyd-kit", name: "Hydraulic Cylinder Seal Kit", unit: "kit", stockOnHand: 9, leadTimeDays: 7 },
  "seal-oring-set": { sku: "seal-oring-set", name: "O-Ring Seal Assortment Set", unit: "set", stockOnHand: 24, leadTimeDays: 3 },
  "pump-hyd-04": { sku: "pump-hyd-04", name: "Hydraulic Pump Assembly, Press Class", unit: "pcs", stockOnHand: 2, leadTimeDays: 30 },
  "sensor-press": { sku: "sensor-press", name: "Pressure Transducer Sensor", unit: "pcs", stockOnHand: 11, leadTimeDays: 10 },
  "electrode-tip": { sku: "electrode-tip", name: "Weld Electrode Tip Set", unit: "set", stockOnHand: 40, leadTimeDays: 4 },
  "lube-synth-20l": { sku: "lube-synth-20l", name: "Synthetic Lubricant, 20L Drum", unit: "drum", stockOnHand: 14, leadTimeDays: 5 },
  "coolant-conc-20l": { sku: "coolant-conc-20l", name: "Coolant Concentrate, 20L", unit: "drum", stockOnHand: 10, leadTimeDays: 5 },
  "filter-hyd": { sku: "filter-hyd", name: "Hydraulic Return Line Filter", unit: "pcs", stockOnHand: 22, leadTimeDays: 3 },
  "align-shim-kit": { sku: "align-shim-kit", name: "Precision Alignment Shim Kit", unit: "kit", stockOnHand: 7, leadTimeDays: 5 },
  "vfd-drive-module": { sku: "vfd-drive-module", name: "Variable Frequency Drive Module", unit: "pcs", stockOnHand: 1, leadTimeDays: 42 },
  "gearbox-retrofit-kit": { sku: "gearbox-retrofit-kit", name: "Gearbox Retrofit Kit", unit: "kit", stockOnHand: 2, leadTimeDays: 35 },
  "robot-gripper-kit": { sku: "robot-gripper-kit", name: "Robotic Gripper Service Kit", unit: "kit", stockOnHand: 5, leadTimeDays: 12 },
  "toolholder-cnc": { sku: "toolholder-cnc", name: "CNC Toolholder Set", unit: "set", stockOnHand: 13, leadTimeDays: 8 },
  "conveyor-belt": { sku: "conveyor-belt", name: "Conveyor Belt Section, Heavy Duty", unit: "pcs", stockOnHand: 4, leadTimeDays: 14 },
};

// Which SKUs (and roughly how many) a given action typically draws on. Empty
// arrays mean the action is labor/process-only and doesn't consume spares.
const PARTS_BY_ACTION: Record<string, { sku: string; qty: [number, number] }[]> = {
  "Predictive Monitoring": [{ sku: "sensor-press", qty: [1, 1] }],
  "Increased Inspection Frequency": [],
  "Remote Diagnostics": [],
  "Parameter Adjustment": [],
  "Lubrication & Cooling Optimization": [
    { sku: "lube-synth-20l", qty: [1, 2] },
    { sku: "coolant-conc-20l", qty: [1, 2] },
  ],
  "Load Reduction": [],
  "Predictive Maintenance Work Order": [
    { sku: "filter-hyd", qty: [1, 3] },
    { sku: "lube-synth-20l", qty: [1, 2] },
  ],
  "Bearing Replacement": [
    { sku: "brg-6205", qty: [1, 4] },
    { sku: "seal-oring-set", qty: [1, 1] },
  ],
  "Seal Replacement": [
    { sku: "seal-hyd-kit", qty: [1, 2] },
    { sku: "seal-oring-set", qty: [1, 2] },
  ],
  "Precision Alignment": [{ sku: "align-shim-kit", qty: [1, 1] }],
  "Critical Component Replacement": [
    { sku: "pump-hyd-04", qty: [1, 1] },
    { sku: "sensor-press", qty: [1, 2] },
  ],
  "Equipment Retrofit": [
    { sku: "gearbox-retrofit-kit", qty: [1, 1] },
    { sku: "vfd-drive-module", qty: [1, 1] },
  ],
  "Complete Asset Replacement": [],
};

function buildSpareParts(rng: Rng, action: string, assetType: string): SparePartRequirement[] {
  const template = PARTS_BY_ACTION[action] ?? [];
  return template.map(({ sku: baseSku, qty }) => {
    // Swap in an asset-appropriate variant of the same part where one exists.
    let sku = baseSku;
    if (baseSku === "brg-6205" && /CNC|Machining|Turning/.test(assetType)) sku = "brg-spindle-hd";
    if (baseSku === "filter-hyd" && /Weld/.test(assetType)) sku = "electrode-tip";
    if (baseSku === "pump-hyd-04" && /Conveyor|Material Handling/.test(assetType)) sku = "conveyor-belt";
    if (baseSku === "sensor-press" && /Robot/.test(assetType)) sku = "robot-gripper-kit";
    if (baseSku === "align-shim-kit" && /CNC|Machining|Turning/.test(assetType)) sku = "toolholder-cnc";
    const entry = PARTS_CATALOG[sku] ?? PARTS_CATALOG[baseSku];
    return {
      sku: entry.sku,
      name: entry.name,
      qty: rng.int(qty[0], qty[1]),
      unit: entry.unit,
    };
  });
}

function buildIntervention(
  rng: Rng,
  band: HealthBand,
  riskScore: number,
  criticality: Asset["criticality"],
  enterpriseValue: number,
  assetType: string,
): Intervention {
  const strategyCategory = pickStrategy(band, rng);
  const action = rng.pick(ACTIONS[strategyCategory]);
  const window = rng.pick(WINDOWS[strategyCategory]);
  const spareParts = buildSpareParts(rng, action, assetType);

  const readiness: ExecutionReadiness = {
    spare: spareParts.length === 0 ? true : rng.bool(strategyCategory === "Asset Renewal" ? 0.55 : 0.85),
    crew: rng.bool(0.9),
    contractor: strategyCategory === "Asset Renewal" ? rng.bool(0.6) : true,
    shutdownWindow: strategyCategory === "Planned Maintenance" || strategyCategory === "Asset Renewal" ? rng.bool(0.75) : true,
    permit: rng.bool(0.92),
    budget: strategyCategory === "Asset Renewal" ? rng.bool(0.6) : true,
  };
  const readyCount = Object.values(readiness).filter(Boolean).length;

  const executionCost =
    strategyCategory === "Asset Renewal" ? rng.range(45000, 120000) :
    strategyCategory === "Planned Maintenance" ? rng.range(6000, 22000) :
    strategyCategory === "Degradation Mitigation" ? rng.range(500, 3000) :
    rng.range(200, 1200);

  const productionLossDuringWindow =
    strategyCategory === "Asset Renewal" ? rng.range(15000, 40000) :
    strategyCategory === "Planned Maintenance" ? rng.range(3000, 12000) :
    rng.range(0, 1500);

  const expectedAvailabilityRecoveryPts =
    band === "critical" ? rng.range(9, 16) :
    band === "elevated" ? rng.range(5, 10) :
    band === "watch" ? rng.range(2, 5) : rng.range(0.3, 1.5);

  const expectedOeeRecoveryPts = expectedAvailabilityRecoveryPts * rng.range(0.75, 0.95);

  const feasibility = readyCount / 6;
  const urgency = riskScore / 100;
  const criticalityWeight = criticality === "Bottleneck" ? 1.25 : criticality === "High" ? 1.08 : 1;
  const valueScore = Math.min(1, enterpriseValue / 180000);

  const utilityScore = Math.round(
    Math.min(
      99,
      (valueScore * 40 + urgency * 30 + feasibility * 20 + (criticalityWeight - 1) * 40) * rng.range(0.95, 1.05),
    ),
  );

  return {
    strategyCategory,
    action,
    window,
    windowDate: new Date(Date.now() + rng.int(1, 45) * 86400000).toISOString(),
    expectedAvailabilityRecoveryPts: Math.round(expectedAvailabilityRecoveryPts * 10) / 10,
    expectedOeeRecoveryPts: Math.round(expectedOeeRecoveryPts * 10) / 10,
    expectedThroughputRecoveryUnits: Math.round(expectedOeeRecoveryPts * rng.range(80, 140)),
    mtbfImprovementPct: Math.round(rng.range(8, 35)),
    mttrReductionPct: Math.round(rng.range(5, 28)),
    enterpriseValue: Math.round(enterpriseValue),
    executionCost: Math.round(executionCost),
    productionLossDuringWindow: Math.round(productionLossDuringWindow),
    delayPenaltyPerWeek: Math.round(enterpriseValue * rng.range(0.04, 0.09)),
    readiness,
    spareParts,
    utilityScore: Math.max(8, utilityScore),
    approved: utilityScore >= 55 || riskLevelFromScore(riskScore) === "Critical",
  };
}

function buildValueAtStake(rng: Rng, riskScore: number, plannedHours: number, criticality: Asset["criticality"]): ValueAtStake {
  const criticalityMult = criticality === "Bottleneck" ? 1.4 : criticality === "High" ? 1.15 : 1;
  const technical = Math.round(riskScore * plannedHours * rng.range(2.2, 3.4) * criticalityMult);
  const business = Math.round(technical * rng.range(1.6, 2.4));
  const breakdown = [
    { label: "Production Loss", value: Math.round(business * rng.range(0.34, 0.42)) },
    { label: "Maintenance Cost", value: Math.round(business * rng.range(0.14, 0.2)) },
    { label: "Quality / Rework Cost", value: Math.round(business * rng.range(0.1, 0.16)) },
    { label: "Customer Service (OTIF)", value: Math.round(business * rng.range(0.12, 0.18)) },
  ];
  const used = breakdown.reduce((s, b) => s + b.value, 0);
  breakdown.push({ label: "Safety & Compliance Exposure", value: Math.max(0, business - used) });
  return { technical, business, breakdown };
}

function generateAsset(seed: AssetSeed): Asset {
  const rng = new Rng(seed.id);
  const range = BAND_RANGES[seed.band];
  const plannedHours = 24 * 28; // 28-day rolling window
  const oee = rng.range(range.oee[0], range.oee[1]);
  const performance = rng.range(0.78, 0.94);
  const quality = rng.range(0.9, 0.99);
  const availability = Math.min(0.99, oee / (performance * quality));

  const waterfall = buildWaterfall(plannedHours, availability, performance, quality);
  const sixBigLosses = buildSixBigLosses(rng, waterfall, seed.dominantLoss);
  const downtime = buildDowntime(rng, seed.downtimeCauses, waterfall.availabilityLossHours);

  const currentHealth = Math.round(rng.range(range.health[0], range.health[1]));
  const { history, rulDays, rulLow, rulHigh } = buildHealthHistory(rng, currentHealth, seed.band);

  const riskScore = Math.round(
    Math.min(97, rng.range(range.risk[0], range.risk[1]) + (seed.criticality === "Bottleneck" ? 6 : 0)),
  );
  const riskLevel = riskLevelFromScore(riskScore);

  const failureSeed = seed.failureModes[0];
  const failure: FailureIntelligence = {
    failureMode: failureSeed.mode,
    rootCause: failureSeed.rootCause,
    confidence: Math.round(rng.range(0.68, 0.95) * 100) / 100,
    contributingFactors: failureSeed.factors,
    sixBigLoss: seed.dominantLoss,
    detectedHoursAgo: rng.int(2, 96),
  };

  const valueAtStake = buildValueAtStake(rng, riskScore, plannedHours, seed.criticality);
  const intervention = buildIntervention(rng, seed.band, riskScore, seed.criticality, valueAtStake.business, seed.type);

  return {
    id: seed.id,
    name: seed.name,
    type: seed.type,
    line: seed.line,
    plant: PLANT,
    plannedHours,
    availability,
    performance,
    quality,
    oee,
    waterfall,
    sixBigLosses,
    downtime,
    healthIndex: currentHealth,
    healthHistory: history,
    rulDays,
    rulLowDays: rulLow,
    rulHighDays: rulHigh,
    riskScore,
    riskLevel,
    criticality: seed.criticality,
    failure,
    valueAtStake,
    recoveredOeePts: intervention.expectedOeeRecoveryPts,
    recoveredCapacityUnits: intervention.expectedThroughputRecoveryUnits,
    intervention,
  };
}

let _cache: Asset[] | null = null;

export function getAssets(): Asset[] {
  if (!_cache) {
    _cache = ASSET_SEEDS.map(generateAsset).sort((a, b) => b.riskScore - a.riskScore);
  }
  return _cache;
}

export function getAsset(id: string): Asset | undefined {
  return getAssets().find((a) => a.id === id);
}

export function getFleetKpis() {
  const assets = getAssets();
  const n = assets.length;
  const avgOee = assets.reduce((s, a) => s + a.oee, 0) / n;
  const avgAvailability = assets.reduce((s, a) => s + a.availability, 0) / n;
  const avgPerformance = assets.reduce((s, a) => s + a.performance, 0) / n;
  const avgQuality = assets.reduce((s, a) => s + a.quality, 0) / n;
  const atRisk = assets.filter((a) => a.riskLevel === "Elevated" || a.riskLevel === "Critical").length;
  const totalValueAtStake = assets.reduce((s, a) => s + a.valueAtStake.business, 0);
  const recoverableValue = assets.reduce((s, a) => s + a.intervention.enterpriseValue, 0);
  const approvedCount = assets.filter((a) => a.intervention.approved).length;
  return {
    avgOee,
    avgAvailability,
    avgPerformance,
    avgQuality,
    atRisk,
    totalAssets: n,
    totalValueAtStake,
    recoverableValue,
    approvedCount,
  };
}

export function getPortfolio(): Asset[] {
  return [...getAssets()].sort((a, b) => b.intervention.utilityScore - a.intervention.utilityScore);
}

export interface SparesDemandLine {
  sku: string;
  name: string;
  unit: string;
  stockOnHand: number;
  leadTimeDays: number;
  qtyRequired: number;
  shortfall: number;
  requiredFor: { assetId: string; assetName: string; qty: number }[];
}

// Rolls every intervention's spare-parts list up into one demand-vs-stock
// view, keyed by SKU. This is the data Warehouse Management actually needs:
// what to pull, what's short, and which assets are waiting on which part.
export function getSparesDemand(): SparesDemandLine[] {
  const assets = getAssets();
  const bySku = new Map<string, SparesDemandLine>();

  for (const asset of assets) {
    for (const part of asset.intervention.spareParts) {
      const catalog = PARTS_CATALOG[part.sku];
      let line = bySku.get(part.sku);
      if (!line) {
        line = {
          sku: part.sku,
          name: part.name,
          unit: part.unit,
          stockOnHand: catalog?.stockOnHand ?? 0,
          leadTimeDays: catalog?.leadTimeDays ?? 0,
          qtyRequired: 0,
          shortfall: 0,
          requiredFor: [],
        };
        bySku.set(part.sku, line);
      }
      line.qtyRequired += part.qty;
      line.requiredFor.push({ assetId: asset.id, assetName: asset.name, qty: part.qty });
    }
  }

  for (const line of bySku.values()) {
    line.shortfall = Math.max(0, line.qtyRequired - line.stockOnHand);
  }

  return [...bySku.values()].sort((a, b) => b.shortfall - a.shortfall || b.qtyRequired - a.qtyRequired);
}
