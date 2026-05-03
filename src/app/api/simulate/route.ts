import { NextResponse } from "next/server";
import { branches, project } from "@/lib/rules";
import { INITIAL_STATE, NEUTRAL_POLICY, Policy, WorldState } from "@/lib/state";

export const runtime = "edge";

type Body = {
  state?: Partial<WorldState>;
  policy?: Partial<Policy>;
  horizon?: number;
  branches?: number;
  seed?: number;
};

export async function POST(req: Request) {
  let body: Body = {};
  try {
    body = await req.json();
  } catch {
    /* empty body ok */
  }
  const start: WorldState = { ...INITIAL_STATE, ...body.state };
  const pol: Policy = { ...NEUTRAL_POLICY, ...body.policy };
  const horizon = clampInt(body.horizon ?? 25, 1, 200);
  const branchCount = clampInt(body.branches ?? 4, 0, 12);
  const seed = body.seed ?? 1;

  const main = project(start, pol, horizon);
  const others = branchCount > 0 ? branches(start, pol, horizon, branchCount, seed) : [];

  return NextResponse.json({
    horizon,
    main: { id: "main", trajectory: main, probability: 1 },
    branches: others,
  });
}

function clampInt(x: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, Math.floor(x)));
}
