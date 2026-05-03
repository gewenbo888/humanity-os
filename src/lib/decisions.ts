// Decision engine. Records decisions, evaluates them under multiple ethical frameworks,
// and projects counterfactual outcomes against the world state.

import { WorldState } from "./state";

export type Decision = {
  id: string;
  text: string;
  context: string;
  weight: number;        // 0..1
  createdAtTick: number;
  expected: { en: string; zh: string };
  counterfactual: { en: string; zh: string };
  regretIndex: number;   // 0..1
};

export type EthicsFramework =
  | "utilitarian"
  | "deontological"
  | "virtue"
  | "contractarian"
  | "care"
  | "longtermist";

export type EthicsScore = Record<EthicsFramework, number>; // -1..1

// Deterministic decision evaluator built from text features.
export function evaluateDecision(text: string): EthicsScore {
  const t = text.toLowerCase();
  const features = {
    benefit: count(t, ["benefit", "save", "improve", "help", "aid", "good", "造福", "拯救", "改善", "帮助"]),
    harm: count(t, ["harm", "hurt", "kill", "damage", "exploit", "lie", "伤害", "欺骗", "剥削", "破坏"]),
    duty: count(t, ["duty", "must", "promise", "oath", "rule", "right", "义务", "承诺", "必须", "权利"]),
    virtue: count(t, ["honest", "courage", "kind", "wise", "fair", "诚实", "勇敢", "善良", "公正"]),
    contract: count(t, ["agree", "consent", "vote", "law", "contract", "同意", "投票", "法律", "契约"]),
    care: count(t, ["care", "family", "child", "elderly", "love", "关怀", "家庭", "孩子", "爱"]),
    longterm: count(t, ["future", "generation", "century", "long", "sustain", "未来", "世代", "可持续"]),
    short: count(t, ["now", "immediate", "quick", "short", "立刻", "短期", "马上"]),
  };
  const norm = (x: number) => Math.tanh(x);

  return {
    utilitarian: norm(features.benefit - features.harm),
    deontological: norm(features.duty - features.harm * 0.5),
    virtue: norm(features.virtue - features.harm * 0.4),
    contractarian: norm(features.contract - features.harm * 0.3),
    care: norm(features.care - features.harm * 0.3),
    longtermist: norm(features.longterm - features.short),
  };
}

export function aggregate(score: EthicsScore): number {
  const v = Object.values(score);
  return v.reduce((a, b) => a + b, 0) / v.length;
}

export function counterfactual(d: Decision, current: WorldState): { delta: Partial<WorldState>; en: string; zh: string } {
  const sign = d.weight * (d.regretIndex - 0.5);
  const delta = {
    stability: clamp(current.stability - sign * 0.05, 0, 1),
    knowledge: clamp(current.knowledge + sign * 0.02, 0, 1),
  };
  return {
    delta,
    en: `If reversed, stability shifts by ${(sign * 5).toFixed(2)}% and knowledge by ${(sign * 2).toFixed(2)}%.`,
    zh: `若反向选择，稳定性变动 ${(sign * 5).toFixed(2)}%，知识变动 ${(sign * 2).toFixed(2)}%。`,
  };
}

function count(t: string, words: string[]): number {
  let n = 0;
  for (const w of words) {
    if (!w) continue;
    let i = 0;
    while ((i = t.indexOf(w, i)) !== -1) {
      n++;
      i += w.length;
    }
  }
  return n;
}

function clamp(x: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, x));
}

export function tradeoffs(score: EthicsScore): { en: string; zh: string }[] {
  const list: { en: string; zh: string }[] = [];
  if (score.utilitarian > 0.3 && score.deontological < 0) {
    list.push({
      en: "Aggregate welfare gain conflicts with rule-based duty.",
      zh: "总体福利的提升与基于规则的义务相冲突。",
    });
  }
  if (score.longtermist > 0.3 && score.care < 0) {
    list.push({
      en: "Long-horizon benefit shifts cost onto present caregivers.",
      zh: "长期收益将代价转嫁给当下的照护者。",
    });
  }
  if (score.contractarian < 0 && score.virtue > 0.2) {
    list.push({
      en: "Virtuous intent without consensual buy-in risks legitimacy.",
      zh: "缺乏共识的良善意图会损害合法性。",
    });
  }
  if (list.length === 0) {
    list.push({
      en: "No sharp framework conflict detected; coherent decision.",
      zh: "未检测到框架间的强冲突；决策较为一致。",
    });
  }
  return list;
}
