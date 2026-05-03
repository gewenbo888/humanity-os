"use client";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { findNode, inboundLinks, KNOWLEDGE } from "@/lib/knowledge";
import ModuleHeader from "@/components/ModuleHeader";
import Graph from "@/components/Graph";

const LAYERS = [
  { id: "physical", domain: "physics" },
  { id: "biological", domain: "biology" },
  { id: "cognitive", domain: "cognition" },
  { id: "social", domain: "society" },
  { id: "economic", domain: "economy" },
  { id: "informational", domain: "information" },
] as const;

export default function RealityPage() {
  const { t, lang } = useI18n();
  const { state, dispatch } = useStore();
  const [layer, setLayer] = useState<string>("physical");

  const node = findNode(state.selectedNode);
  const inbound = node ? inboundLinks(node.id) : [];
  const layerObj = LAYERS.find((l) => l.id === layer)!;

  return (
    <div className="space-y-4">
      <ModuleHeader keyName="reality" />

      <section className="flex flex-wrap gap-2">
        {LAYERS.map((l) => (
          <button key={l.id} onClick={() => setLayer(l.id)}
            className={
              "px-3 py-1.5 text-[11px] uppercase tracking-[0.18em] border rounded-sm font-mono " +
              (layer === l.id ? "border-accent text-accent bg-accent/5" : "border-edge text-sub hover:text-ink")
            }
          >
            {t(`reality.${l.id}`)} <span className="text-dim ml-2 num">{KNOWLEDGE.filter(n => n.domain === l.domain).length}</span>
          </button>
        ))}
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="panel lg:col-span-2">
          <div className="panel-h">
            <span>{t("common.topology")} · {t(`reality.${layer}`)}</span>
            <span className="text-sub text-xs">{t("reality.trace_help")}</span>
          </div>
          <Graph
            selected={state.selectedNode}
            onSelect={(id) => dispatch({ type: "SET_NODE", id })}
            lang={lang}
            height={420}
            filterDomain={layerObj.domain}
          />
        </div>

        <div className="panel">
          <div className="panel-h">
            <span>{t("common.trace")}</span>
          </div>
          {!node ? (
            <div className="p-4 text-sub text-sm">{t("common.select_node")}</div>
          ) : (
            <div className="p-4 space-y-3 text-sm">
              <div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-sub">{t("common.layer")}</div>
                <div className="text-accent font-mono">{node.domain}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-sub">{lang === "en" ? "Concept" : "概念"}</div>
                <div className="text-ink font-mono text-base">{node.label[lang]}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-sub">{lang === "en" ? "Causal expansion" : "因果展开"}</div>
                <div className="text-ink mt-1">{node.explain.expert[lang]}</div>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-edge">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.18em] text-sub mb-1">{t("knowledge.links_out")}</div>
                  {node.links.map((id) => (
                    <button key={id} onClick={() => dispatch({ type: "SET_NODE", id })} className="block text-xs text-sub hover:text-accent font-mono">
                      → {findNode(id)?.label[lang] ?? id}
                    </button>
                  ))}
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-[0.18em] text-sub mb-1">{t("knowledge.links_in")}</div>
                  {inbound.map((n) => (
                    <button key={n.id} onClick={() => dispatch({ type: "SET_NODE", id: n.id })} className="block text-xs text-sub hover:text-accent2 font-mono">
                      ← {n.label[lang]}
                    </button>
                  ))}
                  {inbound.length === 0 && <div className="text-dim text-xs">—</div>}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
