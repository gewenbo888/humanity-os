"use client";
import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { RULES } from "@/lib/rules";
import { SEED_AGENTS } from "@/lib/agents";
import { KNOWLEDGE } from "@/lib/knowledge";
import StatePanel from "@/components/StatePanel";
import Sparkline from "@/components/Sparkline";
import Graph from "@/components/Graph";

const MODULES: { href: string; key: string; glyph: string; metric: string }[] = [
  { href: "/arena", key: "arena", glyph: "△▽", metric: "tradeoff" },
  { href: "/gym", key: "gym", glyph: "◯◐", metric: "calibration" },
  { href: "/ledger", key: "ledger", glyph: "▢◫", metric: "regret" },
  { href: "/simulator", key: "simulator", glyph: "≈≋", metric: "trajectory" },
  { href: "/ethics", key: "ethics", glyph: "✕✓", metric: "framework" },
  { href: "/reality", key: "reality", glyph: "⌬⌭", metric: "causality" },
  { href: "/knowledge", key: "knowledge", glyph: "◇◈", metric: "graph" },
];

export default function OverviewPage() {
  const { t, lang } = useI18n();
  const { state, dispatch } = useStore();
  const w = state.world;

  const trajectories = state.history.map((s) => s.stability);
  const knowledgeTrend = state.history.map((s) => s.knowledge);

  return (
    <div className="space-y-4">
      {/* Hero */}
      <section className="panel grid-bg relative overflow-hidden">
        <div className="absolute inset-0 scan pointer-events-none" />
        <div className="relative p-6 md:p-10">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="pill"><span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />{t("common.online")}</span>
            <span className="pill">{t("brand.version")}</span>
            <span className="pill text-accent border-accent">{t("nav.overview")}</span>
          </div>
          <h1 className="font-mono text-3xl md:text-5xl tracking-tight text-ink leading-tight">
            {t("brand.name")}
          </h1>
          <p className="text-sub mt-2 max-w-2xl text-sm md:text-base">{t("brand.tagline")}</p>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-3 max-w-3xl">
            <div className="panel p-3">
              <div className="text-[10px] uppercase tracking-[0.18em] text-sub">{t("overview.model")}</div>
              <div className="font-mono text-accent text-lg mt-1">{t("overview.model_eq")}</div>
            </div>
            <div className="panel p-3 md:col-span-2">
              <div className="text-[10px] uppercase tracking-[0.18em] text-sub">{t("overview.abstract")}</div>
              <div className="text-ink mt-1 text-sm">{t("overview.intro")}</div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <button className="btn btn-primary" onClick={() => dispatch({ type: "STEP" })}>
              ▶ {t("common.evolve")}
            </button>
            <button className="btn" onClick={() => dispatch({ type: "STEPS", n: 10 })}>
              ⟫ × 10
            </button>
            <button className="btn" onClick={() => dispatch({ type: "RESET" })}>
              ↺ {t("common.reset")}
            </button>
          </div>
        </div>
      </section>

      {/* State + system topology */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <StatePanel />
          <div className="panel">
            <div className="panel-h">
              <span>{t("common.topology")}</span>
              <span className="num text-sub">{KNOWLEDGE.length} nodes</span>
            </div>
            <Graph
              selected={state.selectedNode}
              onSelect={(id) => dispatch({ type: "SET_NODE", id })}
              lang={lang}
              height={360}
            />
          </div>
        </div>

        {/* System health column */}
        <div className="space-y-4">
          <div className="panel">
            <div className="panel-h">
              <span>{t("overview.system_health")}</span>
              <span className="pill text-accent border-accent">{t("common.live")}</span>
            </div>
            <div className="p-3 space-y-3">
              <Health label={t("state.stability")} value={w.stability} series={trajectories} />
              <Health label={t("state.knowledge")} value={w.knowledge} series={knowledgeTrend} />
              <Health label={t("state.trust")} value={w.trust} series={state.history.map((s) => s.trust)} />
              <Health label={t("state.ethics")} value={w.ethics} series={state.history.map((s) => s.ethics)} />
            </div>
          </div>

          <div className="panel">
            <div className="panel-h">
              <span>{t("common.rules")}</span>
              <span className="num text-sub">{RULES.length}</span>
            </div>
            <ul className="text-xs">
              {RULES.map((r) => (
                <li key={r.id} className="link-row">
                  <span className="font-mono text-ink">{r.id}</span>
                  <span className="text-sub truncate max-w-[200px]">{r.describe[lang]}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="panel">
            <div className="panel-h">
              <span>{t("common.agents")}</span>
              <span className="num text-sub">{SEED_AGENTS.length}</span>
            </div>
            <ul className="text-xs">
              {SEED_AGENTS.map((a) => (
                <li key={a.id} className="link-row">
                  <span className="flex items-center gap-2">
                    <span className={"w-1.5 h-1.5 rounded-full " + (a.kind === "ai" ? "bg-accent2" : "bg-accent")} />
                    <span className="text-ink">{a.name[lang]}</span>
                  </span>
                  <span className="font-mono text-sub uppercase tracking-widest text-[9px]">{a.kind}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Modules */}
      <section className="panel">
        <div className="panel-h">
          <span>{t("common.modules")}</span>
          <span className="num text-sub">07</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {MODULES.map((m, i) => (
            <Link key={m.href} href={m.href} className="group p-4 border-r border-b border-edge hover:bg-edge/30 transition-colors relative">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-sub">
                <span className="num">M0{i + 1}</span>
                <span className="text-accent font-mono">{m.glyph}</span>
              </div>
              <div className="mt-3 text-ink text-base font-mono">{t(`nav.${m.key}`)}</div>
              <div className="text-xs text-sub mt-1 line-clamp-2">{t(`${m.key}.subtitle`)}</div>
              <div className="mt-3 flex items-center justify-between text-[10px] uppercase tracking-widest text-dim">
                <span>shared/{m.metric}</span>
                <span className="text-accent group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Ticker */}
      <section className="panel overflow-hidden">
        <div className="panel-h">
          <span>{t("common.tick")} stream</span>
        </div>
        <div className="overflow-hidden whitespace-nowrap py-3">
          <div className="ticker-track inline-flex gap-8 text-[11px] font-mono text-sub">
            {[...RULES, ...RULES].map((r, i) => (
              <span key={i} className="flex items-center gap-2">
                <span className="text-accent">▸</span>
                <span className="text-ink">{r.id.toUpperCase()}</span>
                <span>{r.describe[lang]}</span>
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function Health({ label, value, series }: { label: string; value: number; series: number[] }) {
  return (
    <div>
      <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-sub">
        <span>{label}</span>
        <span className="num text-ink">{(value * 100).toFixed(1)}%</span>
      </div>
      <div className="flex items-center gap-2 mt-1">
        <div className="flex-1 h-[3px] bg-edge rounded-sm overflow-hidden">
          <div className="h-full bg-accent" style={{ width: `${value * 100}%` }} />
        </div>
        <Sparkline data={series.length > 1 ? series : [value, value]} width={64} height={22} />
      </div>
    </div>
  );
}
