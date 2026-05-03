"use client";
import { useMemo, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { branches, project } from "@/lib/rules";
import { POLICY_KEYS, StateKey } from "@/lib/state";
import ModuleHeader from "@/components/ModuleHeader";
import TrajectoryChart from "@/components/TrajectoryChart";

const METRICS: StateKey[] = ["stability", "knowledge", "energy", "inequality", "trust", "ethics", "technology"];

export default function SimulatorPage() {
  const { t, lang } = useI18n();
  const { state, dispatch } = useStore();
  const [horizon, setHorizon] = useState(50);
  const [branchCount, setBranchCount] = useState(6);
  const [metric, setMetric] = useState<StateKey>("stability");
  const [seed, setSeed] = useState(42);

  const result = useMemo(() => {
    const main = project(state.world, state.policy, horizon);
    const others = branches(state.world, state.policy, horizon, branchCount, seed);
    return [{ id: "main", trajectory: main, probability: 1 / (branchCount + 1) }, ...others];
  }, [state.world, state.policy, horizon, branchCount, seed]);

  const apply = () => {
    dispatch({ type: "STEPS", n: horizon });
  };

  const final = result[0].trajectory[result[0].trajectory.length - 1];

  return (
    <div className="space-y-4">
      <ModuleHeader keyName="simulator" />

      <section className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Levers */}
        <div className="panel lg:col-span-1">
          <div className="panel-h">{t("common.lever")}</div>
          <div className="p-3 space-y-3">
            {POLICY_KEYS.map((k) => (
              <div key={k}>
                <label className="text-[10px] uppercase tracking-[0.18em] text-sub flex items-center justify-between">
                  <span>{t(`simulator.lever_${normalizeKey(k)}`)}</span>
                  <span className={"num " + (state.policy[k] > 0 ? "text-accent" : state.policy[k] < 0 ? "text-warn" : "text-ink")}>
                    {state.policy[k] >= 0 ? "+" : ""}{state.policy[k].toFixed(2)}
                  </span>
                </label>
                <input
                  type="range" min={-1} max={1} step={0.05}
                  value={state.policy[k]}
                  onChange={(e) => dispatch({ type: "SET_POLICY", policy: { [k]: parseFloat(e.target.value) } })}
                  className="w-full mt-1 accent-accent"
                />
              </div>
            ))}
            <div className="pt-2 border-t border-edge space-y-3">
              <div>
                <label className="text-[10px] uppercase tracking-[0.18em] text-sub flex items-center justify-between">
                  <span>{t("common.horizon")}</span>
                  <span className="num text-ink">{horizon}{t("common.year")}</span>
                </label>
                <input type="range" min={5} max={150} value={horizon} onChange={(e) => setHorizon(parseInt(e.target.value))} className="w-full mt-1 accent-accent" />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-[0.18em] text-sub flex items-center justify-between">
                  <span>{t("simulator.branches")}</span>
                  <span className="num text-ink">{branchCount}</span>
                </label>
                <input type="range" min={2} max={12} value={branchCount} onChange={(e) => setBranchCount(parseInt(e.target.value))} className="w-full mt-1 accent-accent" />
              </div>
              <button onClick={() => setSeed((s) => s + 1)} className="btn w-full">↻ shuffle branches</button>
              <button onClick={apply} className="btn btn-primary w-full">{t("common.press")} ↪ apply +{horizon}{t("common.year")}</button>
            </div>
          </div>
        </div>

        {/* Trajectory */}
        <div className="panel lg:col-span-3">
          <div className="panel-h">
            <span>{t("simulator.trajectory")} · {t(`state.${metric}`)}</span>
            <div className="flex flex-wrap gap-1">
              {METRICS.map((m) => (
                <button key={m} onClick={() => setMetric(m)}
                  className={"px-2 py-0.5 text-[10px] uppercase tracking-widest border rounded-sm " +
                    (metric === m ? "border-accent text-accent" : "border-edge text-sub hover:text-ink")}>
                  {t(`state.${m}`)}
                </button>
              ))}
            </div>
          </div>
          <TrajectoryChart trajectories={result} metric={metric} height={260} />
          <div className="grid grid-cols-2 md:grid-cols-4 border-t border-edge">
            <Card label={t("simulator.scenario")} value={lang === "en" ? "Main" : "主轨"} accent="text-accent" />
            <Card label={t("simulator.year_label")} value={`Y${final.year}`} />
            <Card label={t(`state.${metric}`)} value={`${(Number(final[metric]) * 100).toFixed(1)}%`} accent="text-accent" />
            <Card label={t("simulator.branches")} value={String(branchCount)} accent="text-accent2" />
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-h">
          <span>{t("common.decisions")}</span>
          <span className="num text-sub">probability-weighted</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-edge">
          {result.slice(0, 3).map((b, idx) => {
            const last = b.trajectory[b.trajectory.length - 1];
            return (
              <div key={b.id} className="p-3 bg-panel">
                <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-sub">
                  <span>{t("common.branch")} {b.id}</span>
                  <span className="num text-ink">{(b.probability * 100).toFixed(0)}%</span>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-2 text-xs">
                  {(["stability","knowledge","inequality","trust"] as StateKey[]).map((k) => (
                    <div key={k}>
                      <div className="text-sub uppercase tracking-widest text-[9px]">{t(`state.${k}`)}</div>
                      <div className={"num text-sm " + (idx === 0 ? "text-accent" : "text-ink")}>
                        {(Number(last[k]) * 100).toFixed(1)}%
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function Card({ label, value, accent = "text-ink" }: { label: string; value: string; accent?: string }) {
  return (
    <div className="p-3 border-r border-edge last:border-r-0">
      <div className="text-[10px] uppercase tracking-[0.18em] text-sub">{label}</div>
      <div className={"num text-lg mt-1 " + accent}>{value}</div>
    </div>
  );
}

function normalizeKey(k: string): string {
  switch (k) {
    case "carbonPrice": return "carbon";
    case "research": return "research";
    case "redistribution": return "redistribution";
    case "computeAccess": return "compute";
    case "education": return "education";
    case "defense": return "defense";
    default: return k;
  }
}
