"use client";

export default function Sparkline({ data, height = 28, width = 100, accent = "#7cf6c8" }: {
  data: number[];
  height?: number;
  width?: number;
  accent?: string;
}) {
  if (!data.length) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = Math.max(0.0001, max - min);
  const path = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = (1 - (v - min) / span) * height;
      return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <path d={path} fill="none" stroke={accent} strokeWidth={1.2} />
    </svg>
  );
}
