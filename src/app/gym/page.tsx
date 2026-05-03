"use client";
import { useMemo, useState } from "react";
import { useI18n } from "@/lib/i18n";
import ModuleHeader from "@/components/ModuleHeader";

type Skill = "logic" | "calibration" | "bias" | "systems";
type Question = {
  skill: Skill;
  difficulty: number; // 0..1
  prompt: { en: string; zh: string };
  options: { en: string[]; zh: string[] };
  answer: number;
  explain: { en: string; zh: string };
};

const BANK: Question[] = [
  {
    skill: "logic",
    difficulty: 0.3,
    prompt: {
      en: "All A are B. Some B are C. Which is necessarily true?",
      zh: "所有 A 是 B。一些 B 是 C。下列哪个必然为真？",
    },
    options: {
      en: ["All A are C", "Some A are C", "Some B are A", "No conclusion"],
      zh: ["所有 A 是 C", "一些 A 是 C", "一些 B 是 A", "无法得出结论"],
    },
    answer: 2,
    explain: {
      en: "Universal-particular composition without overlap proof yields no A↔C conclusion, but some B are A.",
      zh: "全称-特称的复合在没有交集证明时不能推出 A↔C，但确实存在一些 B 是 A。",
    },
  },
  {
    skill: "calibration",
    difficulty: 0.5,
    prompt: {
      en: "You are 90% sure of 50 statements. How many should you get right to be calibrated?",
      zh: "你对 50 个陈述都有 90% 的把握。要被认为是校准良好的，应当答对多少个？",
    },
    options: { en: ["35", "40", "45", "50"], zh: ["35", "40", "45", "50"] },
    answer: 2,
    explain: {
      en: "Calibration means the empirical hit rate matches the stated confidence: 0.9 × 50 = 45.",
      zh: "校准意味着经验命中率与声称的置信度相符：0.9 × 50 = 45。",
    },
  },
  {
    skill: "bias",
    difficulty: 0.4,
    prompt: {
      en: "A trader cites the success of three hedge funds as proof of strategy X. Which bias?",
      zh: "一位交易员以三家成功对冲基金为证支持策略 X。这是哪种偏差？",
    },
    options: {
      en: ["Anchoring", "Confirmation", "Survivorship", "Availability"],
      zh: ["锚定", "确认偏差", "幸存者偏差", "易得性"],
    },
    answer: 2,
    explain: {
      en: "Citing only winners ignores the dropout distribution — survivorship bias.",
      zh: "只引用赢家忽略了退出者分布 —— 幸存者偏差。",
    },
  },
  {
    skill: "systems",
    difficulty: 0.6,
    prompt: {
      en: "Increasing road capacity in a congested city often does what to total traffic over time?",
      zh: "在拥堵的城市中提高道路容量，往往会让总交通量在长期内发生什么？",
    },
    options: {
      en: ["Decreases linearly", "Stays flat", "Initially drops then rises", "Always rises"],
      zh: ["线性下降", "保持不变", "先下降后上升", "始终上升"],
    },
    answer: 2,
    explain: {
      en: "Induced demand: lower friction recruits new trips, restoring or surpassing baseline congestion.",
      zh: "诱发需求：摩擦下降会吸引新的出行需求，从而恢复甚至超过原本的拥堵水平。",
    },
  },
  {
    skill: "logic",
    difficulty: 0.7,
    prompt: {
      en: "If P → Q and ¬Q, what follows?",
      zh: "若 P → Q 且 ¬Q，可以推出什么？",
    },
    options: { en: ["P", "¬P", "Q", "Nothing"], zh: ["P", "¬P", "Q", "什么也推不出"] },
    answer: 1,
    explain: {
      en: "Modus tollens: contrapositive of implication.",
      zh: "否定后件律：蕴含的逆否。",
    },
  },
  {
    skill: "calibration",
    difficulty: 0.8,
    prompt: {
      en: "A 70% confidence forecast verified 4/10 times — your model is:",
      zh: "70% 置信度的预测在 10 次中只命中 4 次 —— 你的模型属于：",
    },
    options: {
      en: ["Underconfident", "Calibrated", "Overconfident", "Insufficient sample"],
      zh: ["欠自信", "校准良好", "过自信", "样本不足"],
    },
    answer: 2,
    explain: {
      en: "Hit rate (40%) is below stated confidence (70%) — overconfident.",
      zh: "命中率 (40%) 低于声称的置信度 (70%) —— 过自信。",
    },
  },
  {
    skill: "bias",
    difficulty: 0.7,
    prompt: {
      en: "Which framing makes risk feel larger?",
      zh: "哪种表述会让风险感觉更大？",
    },
    options: {
      en: ["10% will die", "90% will survive", "Same impact", "Depends on audience"],
      zh: ["10% 死亡", "90% 存活", "影响相同", "取决于受众"],
    },
    answer: 0,
    explain: {
      en: "Loss-framed wording amplifies perceived risk (framing effect).",
      zh: "以损失为框架的表述会放大对风险的感知（框架效应）。",
    },
  },
];

export default function GymPage() {
  const { t, lang } = useI18n();
  const [skills, setSkills] = useState<Record<Skill, number>>({
    logic: 0.5,
    calibration: 0.5,
    bias: 0.5,
    systems: 0.5,
  });
  const [streak, setStreak] = useState(0);
  const [session, setSession] = useState(1);
  const [picked, setPicked] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<"" | "ok" | "no">("");

  const target = useMemo(() => {
    const weakest = (Object.keys(skills) as Skill[]).reduce((a, b) =>
      skills[a] < skills[b] ? a : b,
    );
    const candidates = BANK.filter((q) => q.skill === weakest);
    return pickByDifficulty(candidates, skills[weakest], session);
  }, [skills, session]);

  const submit = () => {
    if (picked === null) return;
    const correct = picked === target.answer;
    setSkills((prev) => ({
      ...prev,
      [target.skill]: clamp(prev[target.skill] + (correct ? 0.06 : -0.04)),
    }));
    setStreak((s) => (correct ? s + 1 : 0));
    setFeedback(correct ? "ok" : "no");
  };

  const next = () => {
    setPicked(null);
    setFeedback("");
    setSession((s) => s + 1);
  };

  return (
    <div className="space-y-4">
      <ModuleHeader keyName="gym" />

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 panel">
          <div className="panel-h">
            <span>
              {t("gym.session")} <span className="num text-ink">#{session.toString().padStart(3, "0")}</span> · {t(`gym.skill_${target.skill}`)}
            </span>
            <span className="pill">
              {t("common.difficulty")} <span className="num text-ink">{(target.difficulty * 10).toFixed(0)}/10</span>
            </span>
          </div>
          <div className="p-5">
            <div className="text-ink text-base md:text-lg leading-relaxed mb-5">
              {target.prompt[lang]}
            </div>
            <ul className="space-y-2">
              {target.options[lang].map((opt, i) => {
                const correct = feedback && i === target.answer;
                const wrong = feedback === "no" && i === picked;
                return (
                  <li key={i}>
                    <button
                      onClick={() => !feedback && setPicked(i)}
                      className={
                        "w-full text-left flex items-center gap-3 px-3 py-2.5 border rounded-sm font-mono text-sm transition-colors " +
                        (correct ? "border-accent text-accent bg-accent/5" :
                         wrong ? "border-crit text-crit bg-crit/5" :
                         picked === i ? "border-accent2 text-ink bg-accent2/5" :
                         "border-edge text-sub hover:text-ink hover:border-accent")
                      }
                    >
                      <span className="num text-dim w-4">{String.fromCharCode(65 + i)}</span>
                      <span>{opt}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {feedback && (
              <div className="mt-4 p-3 border border-edge rounded-sm text-sm bg-bg">
                <div className={"font-mono text-xs " + (feedback === "ok" ? "text-accent" : "text-warn")}>
                  {feedback === "ok" ? t("gym.answer_correct") : t("gym.answer_wrong")}
                </div>
                <div className="text-ink mt-1">{target.explain[lang]}</div>
              </div>
            )}
            <div className="mt-4 flex gap-2">
              {!feedback ? (
                <button onClick={submit} disabled={picked === null} className="btn btn-primary">
                  {t("common.submit")}
                </button>
              ) : (
                <button onClick={next} className="btn btn-primary">
                  {t("common.next")} →
                </button>
              )}
              <span className="ml-auto pill">
                {t("gym.streak")} <span className="num text-ink">{streak}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-h">
            <span>{t("gym.level")}</span>
          </div>
          <div className="p-3 space-y-3">
            {(Object.keys(skills) as Skill[]).map((s) => (
              <SkillBar key={s} label={t(`gym.skill_${s}`)} value={skills[s]} />
            ))}
            <p className="text-xs text-sub mt-4">{t("gym.explain_help")}</p>
          </div>
        </div>
      </section>
    </div>
  );
}

function SkillBar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-sub">
        <span>{label}</span>
        <span className="num text-ink">{(value * 100).toFixed(0)}%</span>
      </div>
      <div className="h-1.5 bg-edge mt-1 rounded-sm overflow-hidden">
        <div className="h-full bg-accent" style={{ width: `${value * 100}%` }} />
      </div>
    </div>
  );
}

function pickByDifficulty(qs: Question[], level: number, salt: number): Question {
  if (qs.length === 0) return BANK[salt % BANK.length];
  qs.sort((a, b) => Math.abs(a.difficulty - level) - Math.abs(b.difficulty - level));
  return qs[salt % qs.length];
}

function clamp(x: number) { return Math.max(0, Math.min(1, x)); }
