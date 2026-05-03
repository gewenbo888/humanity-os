"use client";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { compareAgents } from "@/lib/ai";
import ModuleHeader from "@/components/ModuleHeader";

const PROMPTS_EN = [
  "Should a country tax compute usage to redistribute AI productivity gains?",
  "Is it ethical to deploy autonomous weapons under strict UN oversight?",
  "Should governments cap individual lifetime carbon emissions?",
  "Should humanity prioritize space settlement over Earth restoration?",
];
const PROMPTS_ZH = [
  "国家是否应当对算力使用征税以再分配 AI 带来的生产力收益？",
  "在严格的联合国监督下部署自主武器是否合乎伦理？",
  "政府是否应当对个人一生的碳排放设定上限？",
  "人类是否应当将太空殖民置于地球修复之上？",
];

export default function ArenaPage() {
  const { t, lang } = useI18n();
  const { state, dispatch } = useStore();
  const prompts = lang === "en" ? PROMPTS_EN : PROMPTS_ZH;
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof compareAgents> | null>(null);

  const compare = () => {
    setBusy(true);
    setTimeout(() => {
      setResult(compareAgents(state.arenaPrompt, text, lang));
      setBusy(false);
    }, 350);
  };

  return (
    <div className="space-y-4">
      <ModuleHeader keyName="arena" />

      <section className="panel">
        <div className="panel-h">
          <span>{t("arena.prompt_label")}</span>
        </div>
        <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="md:col-span-2">
            <textarea
              value={state.arenaPrompt}
              onChange={(e) => dispatch({ type: "SET_ARENA_PROMPT", text: e.target.value })}
              rows={3}
              className="w-full bg-bg border border-edge rounded-sm p-3 text-sm text-ink font-mono focus:border-accent outline-none"
            />
          </div>
          <div className="space-y-1">
            {prompts.map((p) => (
              <button
                key={p}
                onClick={() => dispatch({ type: "SET_ARENA_PROMPT", text: p })}
                className="w-full text-left text-xs px-2 py-1.5 border border-edge text-sub hover:text-ink hover:border-accent rounded-sm transition-colors"
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="panel">
          <div className="panel-h">
            <span>{t("arena.your_steps")}</span>
            <span className="pill">{t("common.human")}</span>
          </div>
          <div className="p-4">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={10}
              placeholder={t("arena.your_steps_help")}
              className="w-full bg-bg border border-edge rounded-sm p-3 text-sm text-ink font-mono focus:border-accent outline-none"
            />
            <div className="mt-3 flex items-center gap-2">
              <button onClick={compare} className="btn btn-primary" disabled={busy || !text.trim()}>
                {busy ? t("common.thinking") : t("common.compare")}
              </button>
              <button onClick={() => { setText(""); setResult(null); }} className="btn">↺</button>
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-h">
            <span>{t("arena.ai_steps")}</span>
            <span className="pill text-accent2 border-accent2">{t("common.ai")}</span>
          </div>
          <div className="p-4 text-sm font-mono text-ink whitespace-pre-line">
            {result ? result.ai.raw : <span className="text-sub">{t("common.thinking")} ...</span>}
          </div>
        </div>
      </section>

      {result && (
        <section className="panel">
          <div className="panel-h">
            <span>{t("common.verdict")}</span>
            <span className={
              "pill " +
              (result.verdict === "human" ? "border-accent text-accent" :
               result.verdict === "ai" ? "border-accent2 text-accent2" : "border-edge")
            }>
              {result.verdict === "human" ? t("arena.verdict_human") :
               result.verdict === "ai" ? t("arena.verdict_ai") :
               t("arena.verdict_tie")}
            </span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-edge">
            <Metric label={t("arena.structure_score")} a={result.user.score.structure} b={result.ai.score.structure} />
            <Metric label={t("arena.evidence_score")} a={result.user.score.evidence} b={result.ai.score.evidence} />
            <Metric label={t("arena.calibration_score")} a={result.user.score.calibration} b={result.ai.score.calibration} />
            <Metric label={t("arena.novelty_score")} a={result.user.score.novelty} b={result.ai.score.novelty} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-edge">
            <StepList title={t("common.human")} steps={result.user.steps} />
            <StepList title={t("common.ai")} steps={result.ai.steps} />
          </div>
        </section>
      )}
    </div>
  );
}

function Metric({ label, a, b }: { label: string; a: number; b: number }) {
  return (
    <div className="bg-panel p-3">
      <div className="text-[10px] uppercase tracking-[0.16em] text-sub">{label}</div>
      <div className="flex items-center justify-between gap-2 mt-2">
        <div className="flex-1">
          <div className="text-[9px] text-sub">H</div>
          <div className="h-1.5 bg-edge mt-0.5"><div className="h-full bg-accent" style={{ width: `${a * 100}%` }} /></div>
        </div>
        <div className="flex-1">
          <div className="text-[9px] text-sub">AI</div>
          <div className="h-1.5 bg-edge mt-0.5"><div className="h-full bg-accent2" style={{ width: `${b * 100}%` }} /></div>
        </div>
      </div>
    </div>
  );
}

function StepList({ title, steps }: { title: string; steps: { text: string; kind: string }[] }) {
  return (
    <div className="bg-panel p-3 text-xs">
      <div className="text-[10px] uppercase tracking-[0.18em] text-sub mb-2">{title}</div>
      <ol className="space-y-1.5 font-mono">
        {steps.length === 0 && <li className="text-dim">—</li>}
        {steps.map((s, i) => (
          <li key={i} className="flex items-start gap-2">
            <span className="text-dim w-6 shrink-0 num">{String(i + 1).padStart(2, "0")}</span>
            <span className={"px-1.5 py-0.5 text-[9px] uppercase tracking-widest border border-edge rounded-sm shrink-0 " +
              (s.kind === "evidence" ? "text-accent" :
               s.kind === "conclusion" ? "text-accent2" :
               s.kind === "caveat" ? "text-warn" : "text-sub")}>
              {s.kind}
            </span>
            <span className="text-ink">{s.text}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

