import { PipelineDiagram } from "@/components/PipelineDiagram";

export default function PipelinePage() {
  return (
    <div className="space-y-8">
      <div className="animate-rise">
        <div className="mb-1 font-mono text-[11px] uppercase tracking-[0.16em] text-amber/80">
          Solution architecture
        </div>
        <h1 className="font-display text-[26px] font-semibold text-ink">
          How the implicit digital twin works
        </h1>
        <p className="mt-1.5 max-w-3xl font-body text-[13.5px] text-ink-dim">
          There is no 3D CAD model here. The &ldquo;twin&rdquo; is the continuously updated set of health, risk and
          value states this pipeline maintains for every asset, derived entirely from operational data. Four
          functional layers turn raw signals into a scheduled, explainable maintenance decision.
        </p>
      </div>
      <PipelineDiagram />
    </div>
  );
}
