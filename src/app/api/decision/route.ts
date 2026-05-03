import { NextResponse } from "next/server";
import { aggregate, evaluateDecision, tradeoffs } from "@/lib/decisions";
import { critique } from "@/lib/ai";

export const runtime = "edge";

export async function POST(req: Request) {
  const { text = "", lang = "en" } = (await req.json().catch(() => ({}))) as { text?: string; lang?: "en" | "zh" };
  if (!text.trim()) {
    return NextResponse.json({ error: "text is required" }, { status: 400 });
  }
  const score = evaluateDecision(text);
  const agg = aggregate(score);
  return NextResponse.json({
    score,
    aggregate: agg,
    tradeoffs: tradeoffs(score),
    critique: critique(score, lang === "zh" ? "zh" : "en"),
  });
}
