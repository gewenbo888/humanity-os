"use client";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { findNode, searchNodes, inboundLinks } from "@/lib/knowledge";
import ModuleHeader from "@/components/ModuleHeader";
import Graph from "@/components/Graph";

const LEVELS = ["child", "student", "expert", "research"] as const;

export default function KnowledgePage() {
  const { t, lang } = useI18n();
  const { state, dispatch } = useStore();
  const [q, setQ] = useState("");
  const [level, setLevel] = useState<typeof LEVELS[number]>("student");

  const node = findNode(state.selectedNode);
  const results = searchNodes(q, lang);

  return (
    <div className="space-y-4">
      <ModuleHeader keyName="knowledge" />

      <section className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="panel">
          <div className="panel-h">{t("common.search")}</div>
          <div className="p-3 space-y-2">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("knowledge.search_placeholder")}
              className="w-full bg-bg border border-edge rounded-sm px-2 py-1.5 text-sm text-ink font-mono focus:border-accent outline-none"
            />
            <ul className="max-h-[420px] overflow-auto">
              {results.map((n) => (
                <li key={n.id}>
                  <button
                    onClick={() => dispatch({ type: "SET_NODE", id: n.id })}
                    className={
                      "w-full text-left px-2 py-1.5 text-xs font-mono border border-transparent rounded-sm " +
                      (state.selectedNode === n.id ? "border-accent text-accent bg-accent/5" : "text-sub hover:text-ink hover:border-edge")
                    }
                  >
                    <span className="text-dim text-[10px] uppercase tracking-widest mr-2">{n.domain.slice(0, 3)}</span>
                    {n.label[lang]}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="panel lg:col-span-2">
          <div className="panel-h">
            <span>{t("common.knowledge_graph")}</span>
            <span className="num text-sub">{results.length}</span>
          </div>
          <Graph
            selected={state.selectedNode}
            onSelect={(id) => dispatch({ type: "SET_NODE", id })}
            lang={lang}
            height={420}
          />
        </div>

        <div className="panel">
          <div className="panel-h">
            <span>{lang === "en" ? "Explanation" : "解释"}</span>
          </div>
          {!node ? (
            <div className="p-4 text-sub text-sm">{t("common.select_node")}</div>
          ) : (
            <div className="p-4 space-y-3 text-sm">
              <div className="font-mono text-ink text-base">{node.label[lang]}</div>
              <div className="flex flex-wrap gap-1">
                {LEVELS.map((l) => (
                  <button key={l} onClick={() => setLevel(l)}
                    className={
                      "px-2 py-0.5 text-[10px] uppercase tracking-widest border rounded-sm " +
                      (level === l ? "border-accent text-accent" : "border-edge text-sub hover:text-ink")
                    }>
                    {t(`knowledge.level_${l}`)}
                  </button>
                ))}
              </div>
              <div className="text-ink leading-relaxed border-l-2 border-accent pl-3">
                {node.explain[level][lang]}
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-edge text-xs">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.18em] text-sub mb-1">{t("knowledge.links_out")}</div>
                  {node.links.map((id) => (
                    <button key={id} onClick={() => dispatch({ type: "SET_NODE", id })} className="block text-sub hover:text-accent font-mono">
                      → {findNode(id)?.label[lang] ?? id}
                    </button>
                  ))}
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-[0.18em] text-sub mb-1">{t("knowledge.links_in")}</div>
                  {inboundLinks(node.id).map((n) => (
                    <button key={n.id} onClick={() => dispatch({ type: "SET_NODE", id: n.id })} className="block text-sub hover:text-accent2 font-mono">
                      ← {n.label[lang]}
                    </button>
                  ))}
                  {inboundLinks(node.id).length === 0 && <div className="text-dim">—</div>}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
