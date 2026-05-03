"use client";
import { useI18n } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { fmtPct, STATE_KEYS } from "@/lib/state";

export default function StatePanel({ compact = false }: { compact?: boolean }) {
  const { state } = useStore();
  const { t } = useI18n();
  const w = state.world;

  return (
    <div className="panel">
      <div className="panel-h">
        <span>{t("common.shared_state")}</span>
        <span className="num text-accent">Y{w.year}</span>
      </div>
      <div className={"grid " + (compact ? "grid-cols-2" : "grid-cols-2 md:grid-cols-4")}>
        {STATE_KEYS.map((k) => {
          const raw = w[k];
          const isPct = k !== "population";
          const display = isPct ? fmtPct(raw as number) : `${(raw as number).toFixed(2)}B`;
          const pct = isPct ? (raw as number) : Math.min(1, (raw as number) / 12);
          const color =
            k === "inequality" ? (pct > 0.6 ? "bg-warn" : "bg-accent2") :
            k === "stability" || k === "trust" ? (pct < 0.4 ? "bg-warn" : "bg-accent") :
            "bg-accent";
          return (
            <div key={k} className="border-r border-b border-edge p-3 last:border-r-0">
              <div className="text-[10px] uppercase tracking-[0.16em] text-sub">{t(`state.${k}`)}</div>
              <div className="num text-lg text-ink mt-1">{display}</div>
              <div className="h-[3px] bg-edge mt-2 rounded-sm overflow-hidden">
                <div className={"h-full " + color} style={{ width: `${pct * 100}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
