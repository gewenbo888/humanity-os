import { NextResponse } from "next/server";
import { SEED_AGENTS } from "@/lib/agents";

export const runtime = "edge";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const id = url.searchParams.get("id");
  if (id) {
    const a = SEED_AGENTS.find((x) => x.id === id);
    if (!a) return NextResponse.json({ error: "not_found" }, { status: 404 });
    return NextResponse.json(a);
  }
  return NextResponse.json({ agents: SEED_AGENTS });
}
