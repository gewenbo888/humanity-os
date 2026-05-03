import { NextResponse } from "next/server";
import { compareAgents } from "@/lib/ai";

export const runtime = "edge";

export async function POST(req: Request) {
  const { prompt = "", text = "", lang = "en" } = (await req.json().catch(() => ({}))) as {
    prompt?: string;
    text?: string;
    lang?: "en" | "zh";
  };
  if (!prompt.trim() || !text.trim()) {
    return NextResponse.json({ error: "prompt and text are required" }, { status: 400 });
  }
  const result = compareAgents(prompt, text, lang === "zh" ? "zh" : "en");
  return NextResponse.json(result);
}
