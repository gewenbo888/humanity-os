// AI orchestrator. Deterministic local agent that reasons about prompts,
// scores user reasoning traces, and explains world dynamics. No external API.

import { Agent, SEED_AGENTS } from "./agents";
import { evaluateDecision, EthicsScore, aggregate } from "./decisions";
import { KNOWLEDGE, KNode } from "./knowledge";

export type ReasoningStep = {
  text: string;
  kind: "claim" | "evidence" | "inference" | "caveat" | "conclusion";
};

export type ReasoningScore = {
  structure: number;     // 0..1
  evidence: number;
  calibration: number;
  novelty: number;
};

export function classifyStep(line: string): ReasoningStep["kind"] {
  const t = line.toLowerCase().trim();
  if (/^(therefore|so|thus|conclusion|因此|所以|综上)/.test(t)) return "conclusion";
  if (/^(however|but|caveat|限制|然而|但是|注意)/.test(t)) return "caveat";
  if (/^(because|since|as|因为|由于|根据)/.test(t)) return "inference";
  if (/^(evidence|data|study|证据|数据|研究|来源)/.test(t) || /\d+%|\d{4}/.test(t)) return "evidence";
  return "claim";
}

export function scoreReasoning(text: string): { steps: ReasoningStep[]; score: ReasoningScore } {
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const steps: ReasoningStep[] = lines.map((l) => ({ text: l, kind: classifyStep(l) }));
  const counts = {
    claim: steps.filter((s) => s.kind === "claim").length,
    evidence: steps.filter((s) => s.kind === "evidence").length,
    inference: steps.filter((s) => s.kind === "inference").length,
    caveat: steps.filter((s) => s.kind === "caveat").length,
    conclusion: steps.filter((s) => s.kind === "conclusion").length,
  };

  const total = steps.length || 1;

  const structure = clamp(
    (counts.inference > 0 ? 0.3 : 0) +
      (counts.conclusion > 0 ? 0.3 : 0) +
      Math.min(0.4, total / 10),
  );
  const evidence = clamp(counts.evidence / Math.max(2, counts.claim));
  const calibration = clamp(0.4 + 0.6 * Math.min(1, counts.caveat / Math.max(1, counts.conclusion)));
  const novelty = clamp(uniqueRatio(lines) * 0.7 + Math.min(0.3, total / 12));

  return { steps, score: { structure, evidence, calibration, novelty } };
}

export function aiReasoningTrace(prompt: string, lang: "en" | "zh"): string {
  const t = prompt.toLowerCase();
  const stems = lang === "en"
    ? [
        "Restate the problem in operational terms.",
        "Identify the dominant variable.",
        "List two opposing hypotheses.",
        "Pick the one that survives most evidence.",
        "Surface the strongest counter-example.",
        "State a calibrated conclusion with uncertainty.",
      ]
    : [
        "用可操作的语言重述问题。",
        "识别主导变量。",
        "列出两个对立假设。",
        "选择最经得起证据检验的那个。",
        "暴露最强的反例。",
        "给出带有不确定性的、校准的结论。",
      ];

  const focus = pickFocus(t, lang);
  return stems
    .map((s, i) => `${i + 1}. ${s}${i === 1 && focus ? `  → ${focus}` : ""}`)
    .join("\n");
}

function pickFocus(t: string, lang: "en" | "zh"): string {
  if (/energy|能源|electricity|电/.test(t)) return lang === "en" ? "energy abundance × technology" : "能源充裕 × 技术";
  if (/ai|artificial|人工智能|算法/.test(t)) return lang === "en" ? "compute access × alignment" : "算力获取 × 对齐";
  if (/inequality|gini|不平等|分配/.test(t)) return lang === "en" ? "redistribution × education" : "再分配 × 教育";
  if (/ethic|moral|伦理|道德/.test(t)) return lang === "en" ? "framework conflict × stakeholders" : "框架冲突 × 利益相关者";
  return lang === "en" ? "state × decision feedback" : "状态 × 决策反馈";
}

export function compareAgents(prompt: string, userText: string, lang: "en" | "zh") {
  const user = scoreReasoning(userText);
  const aiTrace = aiReasoningTrace(prompt, lang);
  const ai = scoreReasoning(aiTrace);
  const userAvg = avg(user.score);
  const aiAvg = avg(ai.score);
  const verdict = userAvg > aiAvg + 0.05 ? "human" : aiAvg > userAvg + 0.05 ? "ai" : "tie";
  return { user, ai: { ...ai, raw: aiTrace }, verdict, userAvg, aiAvg };
}

export function explain(state: { ethics?: number; stability?: number; trust?: number }, lang: "en" | "zh"): string {
  const e = state.ethics ?? 0.5;
  const s = state.stability ?? 0.5;
  const tr = state.trust ?? 0.5;
  if (lang === "zh") {
    return `当前伦理指数 ${(e * 100).toFixed(1)}%，稳定性 ${(s * 100).toFixed(1)}%，制度信任 ${(tr * 100).toFixed(1)}%。建议优先恢复信任，而非追求短期稳定。`;
  }
  return `Ethics index ${(e * 100).toFixed(1)}%, stability ${(s * 100).toFixed(1)}%, trust ${(tr * 100).toFixed(1)}%. Prioritize trust restoration over short-term stability.`;
}

export function critique(score: EthicsScore, lang: "en" | "zh"): string {
  const agg = aggregate(score);
  if (lang === "zh") {
    if (agg > 0.4) return "整体方向稳健，但请检查长期外部性。";
    if (agg > 0) return "勉强可接受。建议显式列出受损方。";
    return "存在明显伦理风险。建议重写动机叙述。";
  }
  if (agg > 0.4) return "Overall direction is sound; check long-horizon externalities.";
  if (agg > 0) return "Marginally acceptable. List who is harmed, explicitly.";
  return "Significant ethical risk. Rewrite the motivation narrative.";
}

export function relevantAgents(): Agent[] {
  return SEED_AGENTS;
}

export function relevantNodes(query: string): KNode[] {
  const t = query.toLowerCase();
  return KNOWLEDGE.filter((n) => n.id.includes(t) || n.label.en.toLowerCase().includes(t) || n.label.zh.includes(query)).slice(0, 6);
}

function avg(s: ReasoningScore): number {
  return (s.structure + s.evidence + s.calibration + s.novelty) / 4;
}

function clamp(x: number): number {
  return Math.max(0, Math.min(1, x));
}

function uniqueRatio(lines: string[]): number {
  if (lines.length === 0) return 0;
  return new Set(lines).size / lines.length;
}

// re-export so callers can use evaluateDecision in arena/ethics flows
export { evaluateDecision };
