import { NextResponse } from "next/server";
import { INITIAL_STATE } from "@/lib/state";
import { RULES } from "@/lib/rules";
import { SEED_AGENTS } from "@/lib/agents";

export const runtime = "edge";

export async function GET() {
  return NextResponse.json({
    state: INITIAL_STATE,
    rules: RULES.map((r) => ({ id: r.id, domain: r.domain, describe: r.describe })),
    agents: SEED_AGENTS.map((a) => ({ id: a.id, kind: a.kind, name: a.name })),
    kernel: { equation: "S(t+1) = F(S(t), R, A, D)", version: "0.1.0" },
  });
}
