export function fmtPct(v: number, digits = 1): string {
  return `${(v * 100).toFixed(digits)}%`;
}

export function fmtNum(v: number): string {
  return new Intl.NumberFormat("en-IN").format(Math.round(v));
}

// Indian numbering convention: lakh (10^5) and crore (10^7).
export function fmtCurrency(v: number): string {
  const sign = v < 0 ? "-" : "";
  const abs = Math.abs(v);
  if (abs >= 1e7) return `${sign}\u20b9${(abs / 1e7).toFixed(2)}Cr`;
  if (abs >= 1e5) return `${sign}\u20b9${(abs / 1e5).toFixed(1)}L`;
  if (abs >= 1000) return `${sign}\u20b9${(abs / 1000).toFixed(1)}k`;
  return `${sign}\u20b9${Math.round(abs)}`;
}

export function fmtCurrencyFull(v: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(v);
}

export function fmtHours(v: number): string {
  return `${v.toFixed(1)}h`;
}

export function fmtDays(v: number): string {
  return `${Math.round(v)}d`;
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}
