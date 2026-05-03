"use client";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { evaluateDecision, aggregate, counterfactual } from "@/lib/decisions";
import ModuleHeader from "@/components/ModuleHeader";

export default function LedgerPage() {
  const { t, lang } = useI18n();
  const { state, dispatch } = useStore();

  const [text, setText] = useState("");
  const [context, setContext] = useState("");
  const [weight, setWeight] = useState(0.5);

  const add = () => {
    if (!text.trim()) return;
    const score = evaluateDecision(text + " " + context);
    const agg = aggregate(score);
    const regret = clamp(0.5 - agg / 2);
    const cf = counterfactual({ id: "tmp", text, context, weight, createdAtTick: state.world.tick, expected: { en: "", zh: "" }, counterfactual: { en: "", zh: "" }, regretIndex: regret }, state.world);
    dispatch({
      type: "ADD_DECISION",
      d: {
        id: `D${Date.now().toString(36)}`,
        text,
        context,
        weight,
        createdAtTick: state.world.tick,
        regretIndex: regret,
        expected: {
          en: agg > 0 ? "Net positive across frameworks." : "Net negative; consider revising.",
          zh: agg > 0 ? "在多数框架下为正向。" : "在多数框架下为负向；建议修订。",
        },
        counterfactual: { en: cf.en, zh: cf.zh },
      },
    });
    setText(""); setContext(""); setWeight(0.5);
  };

  return (
    <div className="space-y-4">
      <ModuleHeader keyName="ledger" />

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="panel md:col-span-1">
          <div className="panel-h">{t("ledger.add")}</div>
          <div className="p-4 space-y-3">
            <div>
              <label className="text-[10px] uppercase tracking-[0.18em] text-sub">{t("ledger.decision_text")}</label>
              <textarea
                rows={3}
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="w-full mt-1 bg-bg border border-edge rounded-sm p-2 text-sm text-ink font-mono focus:border-accent outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-[0.18em] text-sub">{t("ledger.context")}</label>
              <textarea
                rows={2}
                value={context}
                onChange={(e) => setContext(e.target.value)}
                className="w-full mt-1 bg-bg border border-edge rounded-sm p-2 text-sm text-ink font-mono focus:border-accent outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-[0.18em] text-sub flex items-center justify-between">
                <span>{t("ledger.weight")}</span>
                <span className="num text-ink">{(weight * 100).toFixed(0)}%</span>
              </label>
              <input
                type="range" min={0} max={1} step={0.05}
                value={weight} onChange={(e) => setWeight(parseFloat(e.target.value))}
                className="w-full mt-1 accent-accent"
              />
            </div>
            <button onClick={add} className="btn btn-primary w-full">
              {t("common.decide")}
            </button>
          </div>
        </div>

        <div className="md:col-span-2 panel">
          <div className="panel-h">
            <span>{t("common.decision_log")}</span>
            <span className="num text-sub">{state.decisions.length}</span>
          </div>
          {state.decisions.length === 0 ? (
            <div className="p-8 text-sm text-sub text-center">{t("ledger.empty")}</div>
          ) : (
            <ul>
              {state.decisions.map((d) => (
                <li key={d.id} className="p-4 border-b border-edge">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-sub">
                        <span className="num">{d.id}</span>
                        <span>·</span>
                        <span>tick {d.createdAtTick}</span>
                        <span>·</span>
                        <span>{t("ledger.weight")} {(d.weight * 100).toFixed(0)}%</span>
                      </div>
                      <div className="text-ink mt-1.5 font-mono text-sm">{d.text}</div>
                      {d.context && <div className="text-sub text-xs mt-1">{d.context}</div>}
                    </div>
                    <button
                      onClick={() => dispatch({ type: "REMOVE_DECISION", id: d.id })}
                      className="text-dim hover:text-crit text-xs px-2 py-1 border border-edge rounded-sm"
                    >×</button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3 text-xs">
                    <div className="border border-edge p-2 rounded-sm">
                      <div className="text-[10px] uppercase tracking-[0.16em] text-sub">{t("ledger.expected")}</div>
                      <div className="text-ink mt-1">{d.expected[lang]}</div>
                    </div>
                    <div className="border border-edge p-2 rounded-sm">
                      <div className="text-[10px] uppercase tracking-[0.16em] text-sub">{t("ledger.counter_label")}</div>
                      <div className="text-ink mt-1">{d.counterfactual[lang]}</div>
                    </div>
                    <div className="border border-edge p-2 rounded-sm">
                      <div className="text-[10px] uppercase tracking-[0.16em] text-sub">{t("ledger.regret")}</div>
                      <div className="num text-ink mt-1">{(d.regretIndex * 100).toFixed(0)}%</div>
                      <div className="h-1 bg-edge mt-1">
                        <div className="h-full bg-warn" style={{ width: `${d.regretIndex * 100}%` }} />
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}

function clamp(x: number) { return Math.max(0, Math.min(1, x)); }
