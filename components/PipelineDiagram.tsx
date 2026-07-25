import { ArrowDown } from "lucide-react";
import { Panel } from "./ui";

interface LayerDef {
  index: string;
  title: string;
  subtitle: string;
  engines: string[];
  color: string;
}

const LAYERS: LayerDef[] = [
  {
    index: "01",
    title: "Data Acquisition & Operational Intelligence",
    subtitle: "Turns raw PLC/SCADA/MES/CMMS signals into a trustworthy operational picture.",
    engines: [
      "Data Acquisition Engine",
      "Data Quality Engine",
      "Feature Engineering Engine",
      "OEE Computation Engine",
      "OEE Loss Tree Engine",
      "Downtime Driver Analysis",
      "Bottleneck Identification",
    ],
    color: "#5FCEEA",
  },
  {
    index: "02",
    title: "AI Failure Intelligence",
    subtitle: "Explains why the losses in Layer 1 happened, and standardizes them.",
    engines: [
      "Failure Detection Engine",
      "Root Cause Analysis Engine",
      "Loss Classification (Six Big Losses)",
      "Human-in-the-Loop Validation",
      "Knowledge Learning Repository",
    ],
    color: "#F0AD4E",
  },
  {
    index: "03",
    title: "AI Asset Intelligence",
    subtitle: "The implicit digital twin: a live health, risk and value picture per asset.",
    engines: [
      "Event Intelligence Engine",
      "Asset Health Engine",
      "Prognostics Engine (RUL)",
      "Dynamic Risk Engine",
      "Technical Value-at-Stake",
      "Business Value-at-Stake",
      "Recovery Intelligence Engine",
    ],
    color: "#4FE0B3",
  },
  {
    index: "04",
    title: "Prescriptive Decision Intelligence",
    subtitle: "Converts asset intelligence into a schedulable, explainable maintenance plan.",
    engines: [
      "Intervention Strategy Generation",
      "Performance Recovery Assessment",
      "Enterprise Value-at-Stake Assessment",
      "Enterprise Decision Assessment",
      "Intervention Utility Assessment",
      "Resource & Constraint Management",
      "Enterprise Portfolio Optimization",
      "Maintenance Schedule Optimization",
      "Recommendation & Explainability",
    ],
    color: "#F35760",
  },
];

export function PipelineDiagram() {
  return (
    <div>
      <div className="mb-6 rounded-md border border-dashed border-base-border bg-base-panel/60 px-5 py-3 text-center font-mono text-[11px] uppercase tracking-[0.14em] text-ink-faint">
        Governance · Central Knowledge Base · Human-in-the-Loop · Continuous Learning Loop
      </div>
      <div className="space-y-3">
        {LAYERS.map((layer, i) => (
          <div key={layer.index}>
            <Panel className="relative overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 w-1"
                style={{ background: layer.color }}
              />
              <div className="flex flex-col gap-4 pl-2 md:flex-row md:items-start md:justify-between">
                <div className="md:w-[38%]">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-[11px] tracking-widest" style={{ color: layer.color }}>
                      LAYER {layer.index}
                    </span>
                  </div>
                  <h3 className="mt-1 font-display text-[17px] font-semibold text-ink">{layer.title}</h3>
                  <p className="mt-1.5 font-body text-[12.5px] leading-relaxed text-ink-dim">{layer.subtitle}</p>
                </div>
                <div className="flex flex-1 flex-wrap gap-1.5 md:justify-end">
                  {layer.engines.map((e) => (
                    <span
                      key={e}
                      className="rounded-sm border border-base-border bg-base-raised px-2.5 py-1 font-mono text-[10.5px] text-ink-dim"
                    >
                      {e}
                    </span>
                  ))}
                </div>
              </div>
            </Panel>
            {i < LAYERS.length - 1 && (
              <div className="flex justify-center py-1.5">
                <ArrowDown className="h-3.5 w-3.5 text-ink-faint" />
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="mt-6 rounded-md border border-dashed border-base-border bg-base-panel/60 px-5 py-3 text-center font-mono text-[11px] uppercase tracking-[0.14em] text-ink-faint">
        Maintenance Execution → Actual Results → Prediction vs. Actual → Model Retraining → back to Layer 2 &amp; 3
      </div>
    </div>
  );
}
