// Agent layer: humans + AI systems sharing the same scoring substrate.

export type AgentKind = "human" | "ai";

export type Agent = {
  id: string;
  kind: AgentKind;
  name: { en: string; zh: string };
  cognition: {
    logic: number;
    calibration: number;
    bias: number;
    systems: number;
  };
  resources: {
    time: number;     // 0..1
    energy: number;   // 0..1
    compute: number;  // 0..1
  };
  pattern: { en: string; zh: string };
};

export const SEED_AGENTS: Agent[] = [
  {
    id: "user",
    kind: "human",
    name: { en: "You", zh: "你" },
    cognition: { logic: 0.6, calibration: 0.5, bias: 0.55, systems: 0.5 },
    resources: { time: 0.7, energy: 0.65, compute: 0.1 },
    pattern: { en: "Heuristic + reflective", zh: "启发式 + 反思式" },
  },
  {
    id: "orch",
    kind: "ai",
    name: { en: "Orchestrator", zh: "编排器" },
    cognition: { logic: 0.85, calibration: 0.78, bias: 0.7, systems: 0.82 },
    resources: { time: 1, energy: 1, compute: 0.95 },
    pattern: { en: "Tree-of-thought + critique", zh: "思维树 + 批评" },
  },
  {
    id: "reasoner",
    kind: "ai",
    name: { en: "Reasoner", zh: "推理智能体" },
    cognition: { logic: 0.9, calibration: 0.7, bias: 0.6, systems: 0.7 },
    resources: { time: 1, energy: 1, compute: 0.9 },
    pattern: { en: "Symbolic + chain", zh: "符号 + 链式" },
  },
  {
    id: "explainer",
    kind: "ai",
    name: { en: "Explainer", zh: "解释智能体" },
    cognition: { logic: 0.7, calibration: 0.7, bias: 0.85, systems: 0.6 },
    resources: { time: 1, energy: 1, compute: 0.7 },
    pattern: { en: "Multi-level pedagogy", zh: "多层级教学法" },
  },
  {
    id: "simulator",
    kind: "ai",
    name: { en: "Simulator", zh: "模拟智能体" },
    cognition: { logic: 0.78, calibration: 0.82, bias: 0.7, systems: 0.92 },
    resources: { time: 1, energy: 1, compute: 0.98 },
    pattern: { en: "Counterfactual rollout", zh: "反事实推演" },
  },
];

export function avgScore(a: Agent): number {
  const c = a.cognition;
  return (c.logic + c.calibration + c.bias + c.systems) / 4;
}
