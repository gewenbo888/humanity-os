"use client";
import { WorldState, StateKey } from "@/lib/state";

type Props = {
  trajectories: { id: string; trajectory: WorldState[]; probability: number }[];
  metric: StateKey;
  height?: number;
};

export default function TrajectoryChart({ trajectories, metric, height = 220 }: Props) {
  const w = 720;
  const h = height;
  const pad = { l: 40, r: 16, t: 12, b: 22 };
  const all = trajectories.flatMap((b) => b.trajectory.map((s) => Number(s[metric])));
  const min = Math.min(...all);
  const max = Math.max(...all);
  const span = Math.max(0.0001, max - min);
  const len = trajectories[0]?.trajectory.length ?? 0;

  const x = (i: number) => pad.l + (i / Math.max(1, len - 1)) * (w - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - (v - min) / span) * (h - pad.t - pad.b);

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full">
      <rect width={w} height={h} fill="#0d0f12" />
      {/* gridlines */}
      {[0, 0.25, 0.5, 0.75, 1].map((g, i) => {
        const yy = pad.t + g * (h - pad.t - pad.b);
        return (
          <g key={i}>
            <line x1={pad.l} y1={yy} x2={w - pad.r} y2={yy} stroke="#1a1d22" strokeDasharray="2 4" />
            <text x={6} y={yy + 3} fontSize="9" className="font-mono" fill="#5a626d">
              {(min + (1 - g) * span).toFixed(2)}
            </text>
          </g>
        );
      })}
      {/* trajectories */}
      {trajectories.map((b, idx) => {
        const path = b.trajectory.map((s, i) => `${i === 0 ? "M" : "L"} ${x(i)} ${y(Number(s[metric]))}`).join(" ");
        const stroke = idx === 0 ? "#7cf6c8" : "#9b8cff";
        const opacity = 0.3 + b.probability * 0.7;
        return <path key={b.id} d={path} fill="none" stroke={stroke} strokeWidth={idx === 0 ? 1.6 : 1} opacity={opacity} />;
      })}
      {/* x labels: first/last year */}
      <text x={pad.l} y={h - 6} fontSize="9" className="font-mono" fill="#5a626d">
        Y{trajectories[0]?.trajectory[0]?.year}
      </text>
      <text x={w - pad.r} y={h - 6} fontSize="9" textAnchor="end" className="font-mono" fill="#5a626d">
        Y{trajectories[0]?.trajectory[len - 1]?.year}
      </text>
    </svg>
  );
}
