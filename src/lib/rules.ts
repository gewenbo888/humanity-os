// Rules engine. Deterministic, transparent transition function for the world state.

import { clamp01, NEUTRAL_POLICY, Policy, WorldState } from "./state";

export type Rule = {
  id: string;
  domain: "physics" | "economy" | "society" | "cognition";
  describe: { en: string; zh: string };
  apply: (s: WorldState, p: Policy) => Partial<WorldState>;
};

export const RULES: Rule[] = [
  {
    id: "thermo",
    domain: "physics",
    describe: {
      en: "Energy abundance bounded by carbon price; technology unlocks ceiling.",
      zh: "能源充裕度受碳价约束，技术解锁上限。",
    },
    apply: (s, p) => ({
      energy: clamp01(s.energy + 0.012 * (s.technology - 0.5) - 0.008 * p.carbonPrice + 0.004 * p.research),
    }),
  },
  {
    id: "research",
    domain: "economy",
    describe: {
      en: "Knowledge compounds with research investment and education.",
      zh: "知识与研发投入和教育投入呈复利增长。",
    },
    apply: (s, p) => ({
      technology: clamp01(s.technology + 0.009 * p.research + 0.003 * p.computeAccess + 0.0015 * s.knowledge),
      knowledge: clamp01(s.knowledge + 0.011 * p.education + 0.002 * s.technology),
    }),
  },
  {
    id: "gini",
    domain: "economy",
    describe: {
      en: "Redistribution lowers inequality; tech without education raises it.",
      zh: "再分配降低不平等；脱离教育的技术提升不平等。",
    },
    apply: (s, p) => ({
      inequality: clamp01(
        s.inequality - 0.014 * p.redistribution + 0.006 * (s.technology - s.knowledge),
      ),
    }),
  },
  {
    id: "stability",
    domain: "society",
    describe: {
      en: "Stability rises with trust and knowledge, falls with inequality and defense escalation.",
      zh: "稳定性随信任与知识上升，随不平等与国防升级下降。",
    },
    apply: (s, p) => ({
      stability: clamp01(
        s.stability + 0.008 * s.trust + 0.005 * s.knowledge - 0.012 * s.inequality - 0.006 * Math.max(0, p.defense),
      ),
    }),
  },
  {
    id: "trust",
    domain: "society",
    describe: {
      en: "Institutional trust tracks ethics index and stability with lag.",
      zh: "制度信任以滞后方式跟随伦理指数与稳定性。",
    },
    apply: (s) => ({
      trust: clamp01(s.trust + 0.6 * (s.ethics - s.trust) * 0.05 + 0.3 * (s.stability - s.trust) * 0.05),
    }),
  },
  {
    id: "ethics",
    domain: "cognition",
    describe: {
      en: "Ethics index drifts toward (knowledge − inequality), bounded.",
      zh: "伦理指数向 (知识 − 不平等) 漂移，受边界约束。",
    },
    apply: (s) => ({
      ethics: clamp01(s.ethics + 0.04 * ((s.knowledge - s.inequality + 1) / 2 - s.ethics)),
    }),
  },
  {
    id: "demography",
    domain: "society",
    describe: {
      en: "Population grows with stability, decays slightly with extreme inequality.",
      zh: "人口随稳定性增长，在极端不平等下轻微衰减。",
    },
    apply: (s) => ({
      population: Math.max(0, s.population + 0.003 * s.stability - 0.002 * Math.max(0, s.inequality - 0.7)),
    }),
  },
];

export function step(state: WorldState, policy: Policy = NEUTRAL_POLICY): WorldState {
  let next: WorldState = { ...state };
  for (const r of RULES) {
    Object.assign(next, r.apply(next, policy));
  }
  next.tick = state.tick + 1;
  next.year = state.year + 1;
  return next;
}

export function project(state: WorldState, policy: Policy, horizonYears: number): WorldState[] {
  const out: WorldState[] = [state];
  let cur = state;
  for (let i = 0; i < horizonYears; i++) {
    cur = step(cur, policy);
    out.push(cur);
  }
  return out;
}

// Multi-branch projection: applies stochastic perturbation to policy to produce N branches.
export function branches(
  state: WorldState,
  policy: Policy,
  horizonYears: number,
  count: number,
  seed = 1,
): { id: string; trajectory: WorldState[]; probability: number }[] {
  const rng = mulberry32(seed);
  const list: { id: string; trajectory: WorldState[]; probability: number }[] = [];
  let pSum = 0;
  for (let i = 0; i < count; i++) {
    const perturbed: Policy = {
      carbonPrice: clampN(policy.carbonPrice + (rng() - 0.5) * 0.4),
      research: clampN(policy.research + (rng() - 0.5) * 0.4),
      redistribution: clampN(policy.redistribution + (rng() - 0.5) * 0.4),
      computeAccess: clampN(policy.computeAccess + (rng() - 0.5) * 0.4),
      education: clampN(policy.education + (rng() - 0.5) * 0.4),
      defense: clampN(policy.defense + (rng() - 0.5) * 0.4),
    };
    const traj = project(state, perturbed, horizonYears);
    const p = 0.5 + rng() * 0.5; // unnormalized weight
    pSum += p;
    list.push({ id: `B${i + 1}`, trajectory: traj, probability: p });
  }
  return list.map((b) => ({ ...b, probability: b.probability / pSum }));
}

function clampN(x: number): number {
  return Math.max(-1, Math.min(1, x));
}

function mulberry32(seed: number) {
  let t = seed >>> 0;
  return function () {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
