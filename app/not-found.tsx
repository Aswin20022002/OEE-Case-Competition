import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
      <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-amber/80">404</span>
      <h1 className="font-display text-2xl font-semibold text-ink">Asset not found in the fleet</h1>
      <p className="max-w-md font-body text-[13.5px] text-ink-dim">
        This asset ID isn&apos;t in the Operational Intelligence Repository. It may have been decommissioned or
        never existed.
      </p>
      <Link
        href="/"
        className="mt-2 rounded-sm border border-base-border bg-base-raised px-3.5 py-2 font-mono text-[11.5px] text-ink-dim hover:text-amber"
      >
        Back to fleet overview
      </Link>
    </div>
  );
}
