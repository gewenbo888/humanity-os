# Humanity OS · 人类操作系统

A unified computational substrate for human cognition, decisions, and civilization. Seven integrated subsystems share one world model and one decision kernel.

```
World = State + Rules + Agents + Decisions
S(t+1) = F( S(t), R, A, D )
```

## Subsystems

- **Mind Arena** — side-by-side human vs AI reasoning, scored on structure / evidence / calibration / novelty
- **Cognition Gym** — adaptive trainer for logic, calibration, bias awareness, systems thinking
- **Life Ledger** — personal decision timeline with counterfactual projection and regret index
- **Civilization Simulator** — multi-branch world projection under six policy levers
- **Ethics Engine** — six-framework evaluation with explicit trade-offs
- **Reality Explorer** — six-layer world model with causal-neighborhood tracing
- **Knowledge OS** — interactive knowledge graph with four-level explanations

## Shared APIs

```
GET  /api/state
POST /api/simulate
POST /api/decision
GET  /api/knowledge
POST /api/arena/compare
GET  /api/agent/profile
```

All seven UI modules read and write the same world state.

## Bilingual

Full English / 中文 support. The header `[ EN | 中文 ]` toggle switches all UI text, data labels, and AI-generated traces with no page reload.

## Links

- **Live:** [humanity-os.psyverse.fun](https://humanity-os.psyverse.fun)
- **GitHub:** [github.com/gewenbo888/humanity-os](https://github.com/gewenbo888/humanity-os)

## Stack

Next.js 14 (App Router) · React 18 · TypeScript · Tailwind · Edge runtime API routes · zero external state libraries (lightweight React-context store).

## About

Part of the [Psyverse](https://psyverse.fun) portfolio by [Gewenbo](https://psyverse.fun).
