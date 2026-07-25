// Shared recharts styling so every role panel's charts read as one system,
// matching the tokens in tailwind.config.ts (base/ink/amber/teal/red/cyan).

export const CHART_COLORS = {
  amber: "#F0AD4E",
  amberDim: "#8A6428",
  teal: "#4FE0B3",
  tealDim: "#1F6B57",
  red: "#F35760",
  redDim: "#7A2529",
  cyan: "#5FCEEA",
  ink: "#F1F5F8",
  inkDim: "#AEB9C4",
  inkFaint: "#78838F",
  grid: "#2C333C",
  border: "#3C4550",
  panel: "#1E252D",
} as const;

export const AXIS_TICK_STYLE = {
  fill: CHART_COLORS.inkFaint,
  fontSize: 10.5,
  fontFamily: "var(--font-mono)",
} as const;

export const AXIS_LINE_STYLE = { stroke: CHART_COLORS.border };

export const CHART_TOOLTIP_STYLE = {
  contentStyle: {
    background: CHART_COLORS.panel,
    border: `1px solid ${CHART_COLORS.border}`,
    borderRadius: 4,
    fontSize: 12,
    fontFamily: "var(--font-mono)",
  },
  labelStyle: { color: CHART_COLORS.ink },
  itemStyle: { color: CHART_COLORS.inkDim },
} as const;

// Ordered ramp used when bars represent a ranked/categorical series
// (e.g. strategy categories, risk tiers) so the eye reads intensity left-to-right.
export const CATEGORICAL_RAMP = [
  CHART_COLORS.amber,
  CHART_COLORS.cyan,
  CHART_COLORS.teal,
  CHART_COLORS.red,
] as const;
