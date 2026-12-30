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

      {/* Sovereign Infrastructure */}
      <section className="panel">
        <div className="panel-h">
          <span>{lang === "zh" ? "现实主权基础设施 · 创造者实战套件" : "Sovereign Infrastructure · Builder Edition"}</span>
          <span className="pill text-accent border-accent">0% CUT</span>
        </div>
        <div className="p-5 md:p-6 space-y-4">
          <p className="text-sm text-sub max-w-3xl leading-relaxed">
            {lang === "zh"
              ? "每月散买各类 SaaS 与 AI 接口，正在白白烧掉 $2,214（¥15,800+）和大量试错时间。耗时 30 天实测 108 款在线工具后，我们不仅提供 $9 核心 5 件套体验版（立省 $86），更把 18 万字《现实主权》数字 OS（¥99/¥199）与 106 套自托管源码包整合成 $59 合辑（立省 $2,155），所以你能一次性自建并实现 0% 平台抽成。"
              : "Renting fragmented SaaS & AI APIs drains $2,214+ and 20 hours every week. After 30 days auditing 108 live tools, however, start with our $9 Top-5 Starter Pack or package the exact 180k-word Reality Sovereignty OS ($29/$49) and 106 self-hosted Node/CLI kits into one $59 bundle (save $2,155)—so your margin stays yours with 0% platform cut."}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <a
              href="https://psyverse.fun/pay?sku=master&src=humanity-os"
              target="_blank"
              rel="noopener noreferrer"
              className="group panel p-5 hover:border-accent transition-colors block"
            >
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
                {lang === "zh" ? "数字 OS · ¥99 / ¥199 · $29 / $49" : "DIGITAL OS · $29 / $49 · ¥99 / ¥199"}
              </div>
              <div className="mt-2 font-mono text-lg text-ink group-hover:text-accent transition-colors">
                {lang === "zh" ? "《现实主权》五卷本完整版" : "Reality Sovereignty (180k Words)"}
              </div>
              <p className="mt-2 text-xs text-sub leading-relaxed">
                {lang === "zh"
                  ? "94 页精排矢量 PDF + 离线 Web-Book + Obsidian 双链库，涵盖一人工业联合体与独立收款架构。"
                  : "94-page vector PDF + offline Web-Book + Obsidian vault on autonomous systems and direct settlement."}
              </p>
              <div className="mt-3 font-mono text-[11px] text-accent">
                {lang === "zh" ? "前往数字自贩机解锁 →" : "Unlock via psyverse.fun/pay →"}
              </div>
            </a>
            <a
              href="https://psyverse.fun/pay?sku=sovereign-ai&src=humanity-os#arsenal"
              target="_blank"
              rel="noopener noreferrer"
              className="group panel p-5 hover:border-accent2 transition-colors block"
            >
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent2">
                {lang === "zh" ? "生产套件 · $9 体验 / $59 打包（原价 $2,214）" : "PRODUCTION BUNDLE · $9 STARTER · $59 VS $2,214"}
              </div>
              <div className="mt-2 font-mono text-lg text-ink group-hover:text-accent2 transition-colors">
                {lang === "zh" ? "Sovereign AI Hub（108 工具 · 106 源码包）" : "Sovereign AI Hub (108 Tools · 106 Kits)"}
              </div>
              <p className="mt-2 text-xs text-sub leading-relaxed">
                {lang === "zh"
                  ? "108 款在线 Base USDC x402 API 与 MCP 端点 + 106 套自托管 Node/CLI 源码包，支持 5 链 USDC/USDT 验签。"
                  : "108 live Base USDC x402 APIs & MCP endpoints plus 106 self-hosted Node/CLI kits with 5-chain USDC/USDT verification."}
              </p>
              <div className="mt-3 font-mono text-[11px] text-accent2">
                {lang === "zh" ? "立即解锁 $59 源码合辑 →" : "Unlock $59 Builder Bundle →"}
              </div>
            </a>
          </div>
          <div className="flex flex-wrap gap-6 pt-1 font-mono text-[11px] text-sub">
            <a href="https://psyverse.fun/pay?sku=sovereign-ai&tier=starter&src=humanity-os#arsenal" target="_blank" rel="noopener noreferrer" className="hover:text-accent2">
              {lang === "zh" ? "$9 核心 5 件套体验版 →" : "$9 Top-5 Starter Pack →"}
            </a>
            <a href="https://sovereign-ai.psyverse.fun/?src=humanity-os" target="_blank" rel="noopener noreferrer" className="hover:text-accent">
              {lang === "zh" ? "Sovereign AI 108 工具总站 ↗" : "Sovereign AI 108 Tools Hub ↗"}
            </a>
            <a href="https://ai-for-money.psyverse.fun/?src=humanity-os" target="_blank" rel="noopener noreferrer" className="hover:text-accent">
              {lang === "zh" ? "AI 搞钱实战配方库 ↗" : "AI for Money Playbooks ↗"}
            </a>
            <a href="https://psyverse.fun/payment?src=humanity-os" target="_blank" rel="noopener noreferrer" className="hover:text-accent">
              {lang === "zh" ? "微信 · 支付宝 · Base USDC · PayPal ↗" : "WeChat · Alipay · Base USDC · PayPal ↗"}
            </a>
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
