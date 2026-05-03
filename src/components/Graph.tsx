"use client";
import { useMemo } from "react";
import { KNode, KNOWLEDGE } from "@/lib/knowledge";
import { Lang } from "@/lib/i18n";

type Props = {
  selected: string;
  onSelect: (id: string) => void;
  lang: Lang;
  height?: number;
  filterDomain?: string;
};

// Deterministic radial layout — no external graph lib.
export default function Graph({ selected, onSelect, lang, height = 360, filterDomain }: Props) {
  const layout = useMemo(() => layoutNodes(KNOWLEDGE, selected, filterDomain), [selected, filterDomain]);
  const w = 720;
  const h = height;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" preserveAspectRatio="xMidYMid meet">
      <defs>
        <radialGradient id="bg-rad" cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor="#0d0f12" />
          <stop offset="100%" stopColor="#070809" />
        </radialGradient>
      </defs>
      <rect width={w} height={h} fill="url(#bg-rad)" />
      {layout.edges.map((e, i) => (
        <line
          key={i}
          x1={e.x1}
          y1={e.y1}
          x2={e.x2}
          y2={e.y2}
          className={"edge-line " + (e.active ? "active" : "")}
        />
      ))}
      {layout.nodes.map((n) => (
        <g key={n.id} className="cursor-pointer" onClick={() => onSelect(n.id)}>
          <circle
            cx={n.x}
            cy={n.y}
            r={n.id === selected ? 10 : 7}
            className={"node-circle " + (n.id === selected ? "active" : "")}
          />
          <text
            x={n.x}
            y={n.y + (n.id === selected ? 22 : 18)}
            textAnchor="middle"
            fontSize={n.id === selected ? 11 : 10}
            fill={n.id === selected ? "#7cf6c8" : "#8a93a0"}
            className="font-mono"
          >
            {n.label[lang]}
          </text>
        </g>
      ))}
    </svg>
  );
}

function layoutNodes(nodes: KNode[], focus: string, filterDomain?: string) {
  const filtered = filterDomain ? nodes.filter((n) => n.domain === filterDomain) : nodes;
  const center = { x: 360, y: 180 };
  const N = filtered.length;
  const golden = Math.PI * (3 - Math.sqrt(5));
  const placed = filtered.map((n, i) => {
    const focusIdx = filtered.findIndex((f) => f.id === focus);
    const idx = focusIdx >= 0 ? (i - focusIdx + N) % N : i;
    const r = idx === 0 ? 0 : 60 + (idx % 4) * 40 + ((idx * 7) % 30);
    const a = idx * golden;
    return {
      ...n,
      x: center.x + r * Math.cos(a),
      y: center.y + r * Math.sin(a),
    };
  });
  const map = new Map(placed.map((p) => [p.id, p]));
  const edges: { x1: number; y1: number; x2: number; y2: number; active: boolean }[] = [];
  for (const n of placed) {
    for (const tgt of n.links) {
      const m = map.get(tgt);
      if (!m) continue;
      edges.push({
        x1: n.x,
        y1: n.y,
        x2: m.x,
        y2: m.y,
        active: n.id === focus || tgt === focus,
      });
    }
  }
  return { nodes: placed, edges };
}
