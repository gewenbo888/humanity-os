import { NextResponse } from "next/server";
import { KNOWLEDGE, findNode, searchNodes, inboundLinks } from "@/lib/knowledge";

export const runtime = "edge";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const id = url.searchParams.get("id");
  const q = url.searchParams.get("q") ?? "";
  const lang = (url.searchParams.get("lang") === "zh" ? "zh" : "en") as "en" | "zh";

  if (id) {
    const node = findNode(id);
    if (!node) return NextResponse.json({ error: "not_found" }, { status: 404 });
    return NextResponse.json({ node, inbound: inboundLinks(id).map((n) => n.id) });
  }

  return NextResponse.json({
    nodes: searchNodes(q, lang),
    total: KNOWLEDGE.length,
  });
}
