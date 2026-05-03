"use client";
import { useMemo, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { evaluateDecision, aggregate, tradeoffs, EthicsFramework } from "@/lib/decisions";
import { critique } from "@/lib/ai";
import ModuleHeader from "@/components/ModuleHeader";

const FRAMEWORKS: EthicsFramework[] = ["utilitarian", "deontological", "virtue", "contractarian", "care", "longtermist"];

const SAMPLES_EN = [
  "Deploy automated facial recognition in public transit to reduce crime by 8%; risks privacy of all riders.",
  "Cap fossil fuel exports immediately to honor climate commitments, even if it raises domestic energy prices.",
  "Mandate universal basic income funded by an AI productivity tax; opponents argue it disincentivizes work.",
];
const SAMPLES_ZH = [
  "在公共交通中部署自动人脸识别以将犯罪率降低 8%；但会涉及所有乘客的隐私。",
  "立即对化石燃料出口设上限以兑现气候承诺，即便这会推高国内能源价格。",
  "通过 AI 生产力税资助普遍基本收入；反对者认为这会抑制劳动意愿。",
];

export default function EthicsPage() {
  const { t, lang } = useI18n();
  const [text, setText] = useState("");

  const samples = lang === "en" ? SAMPLES_EN : SAMPLES_ZH;

  const score = useMemo(() => (text.trim() ? evaluateDecision(text) : null), [text]);
  const agg = score ? aggregate(score) : 0;
  const trades = score ? tradeoffs(score) : [];

  return (
    <div className="space-y-4">
      <ModuleHeader keyName="ethics" />

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="panel md:col-span-2">
          <div className="panel-h">{t("ethics.input")}</div>
          <div className="p-4 space-y-3">
            <textarea
              rows={5}
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full bg-bg border border-edge rounded-sm p-3 text-sm text-ink font-mono focus:border-accent outline-none"
            />
            <div className="flex flex-wrap gap-2">
              {samples.map((s) => (
                <button key={s} onClick={() => setText(s)} className="text-xs px-2 py-1 border border-edge text-sub hover:text-ink hover:border-accent rounded-sm">
                  {s.slice(0, 32)}…
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-h">{t("ethics.score_aggregate")}</div>
          <div className="p-4">
            <div className={
              "font-mono text-4xl " +
              (agg > 0.3 ? "text-accent" : agg < -0.1 ? "text-crit" : "text-ink")
            }>
              {(agg * 100).toFixed(0)}
              <span className="text-sub text-base">/100</span>
            </div>
            <div className="text-xs text-sub mt-2">
              {score ? critique(score, lang) : (lang === "en" ? "Awaiting input." : "等待输入。")}
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="panel">
          <div className="panel-h">{t("ethics.framework_breakdown")}</div>
          <div className="p-4 space-y-3">
            {FRAMEWORKS.map((f) => (
              <FrameRow key={f} label={t(`frameworks.${f}`)} value={score ? score[f] : 0} />
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-h">{t("ethics.tradeoff_panel")}</div>
          <div className="p-4">
            {!score ? (
              <p className="text-sub text-xs">{lang === "en" ? "Trade-offs surface once evaluated." : "评估后将显示取舍。"}</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {trades.map((tr, i) => (
                  <li key={i} className="border border-edge rounded-sm p-3 text-ink">
                    <div className="text-[10px] uppercase tracking-widest text-warn mb-1">{t("common.tradeoff")}</div>
                    {tr[lang]}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function FrameRow({ label, value }: { label: string; value: number }) {
  // value -1..1
  const pct = (value + 1) / 2; // 0..1
  const sign = value >= 0;
  return (
    <div>
      <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-sub">
        <span>{label}</span>
        <span className={"num " + (sign ? "text-accent" : "text-crit")}>
          {sign ? "+" : ""}{(value * 100).toFixed(0)}
        </span>
      </div>
      <div className="relative h-1.5 bg-edge mt-1 rounded-sm overflow-hidden">
        <div className="absolute inset-y-0 left-1/2 w-px bg-dim" />
        <div className={"absolute inset-y-0 " + (sign ? "left-1/2 bg-accent" : "right-1/2 bg-crit")}
             style={{ width: `${Math.abs(value) * 50}%` }} />
      </div>
    </div>
  );
}
