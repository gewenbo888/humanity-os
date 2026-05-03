// World state model. Single source of truth shared across all 7 modules.

export type WorldState = {
  tick: number;
  year: number;
  population: number;     // billions
  energy: number;         // 0..1 abundance index
  technology: number;     // 0..1
  inequality: number;     // 0..1 (1 = max)
  stability: number;      // 0..1
  knowledge: number;      // 0..1
  ethics: number;         // 0..1
  trust: number;          // 0..1
};

export const INITIAL_STATE: WorldState = {
  tick: 0,
  year: 2026,
  population: 8.1,
  energy: 0.42,
  technology: 0.55,
  inequality: 0.61,
  stability: 0.58,
  knowledge: 0.49,
  ethics: 0.46,
  trust: 0.39,
};

export const STATE_KEYS = [
  "population",
  "energy",
  "technology",
  "inequality",
  "stability",
  "knowledge",
  "ethics",
  "trust",
] as const;

export type StateKey = (typeof STATE_KEYS)[number];

export type Policy = {
  carbonPrice: number;        // -1..1
  research: number;           // -1..1
  redistribution: number;     // -1..1
  computeAccess: number;      // -1..1
  education: number;          // -1..1
  defense: number;            // -1..1
};

export const NEUTRAL_POLICY: Policy = {
  carbonPrice: 0,
  research: 0,
  redistribution: 0,
  computeAccess: 0,
  education: 0,
  defense: 0,
};

export const POLICY_KEYS: (keyof Policy)[] = [
  "carbonPrice",
  "research",
  "redistribution",
  "computeAccess",
  "education",
  "defense",
];

export function clamp01(x: number): number {
  return Math.max(0, Math.min(1, x));
}

export function fmtPct(x: number): string {
  return `${(x * 100).toFixed(1)}%`;
}
