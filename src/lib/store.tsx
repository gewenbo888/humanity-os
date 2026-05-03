"use client";
// Global world store. Single shared state across modules.
// Lightweight implementation (no external dep) using React context.

import React, { createContext, useContext, useEffect, useMemo, useReducer } from "react";
import { INITIAL_STATE, NEUTRAL_POLICY, Policy, WorldState } from "./state";
import { step } from "./rules";
import { Decision } from "./decisions";

type StoreState = {
  world: WorldState;
  policy: Policy;
  decisions: Decision[];
  selectedNode: string;
  arenaPrompt: string;
  history: WorldState[];
};

type Action =
  | { type: "STEP" }
  | { type: "STEPS"; n: number }
  | { type: "RESET" }
  | { type: "SET_POLICY"; policy: Partial<Policy> }
  | { type: "ADD_DECISION"; d: Decision }
  | { type: "REMOVE_DECISION"; id: string }
  | { type: "SET_NODE"; id: string }
  | { type: "SET_ARENA_PROMPT"; text: string };

const INITIAL: StoreState = {
  world: INITIAL_STATE,
  policy: NEUTRAL_POLICY,
  decisions: [],
  selectedNode: "civilization",
  arenaPrompt:
    "Should a country tax compute usage to redistribute AI productivity gains?",
  history: [INITIAL_STATE],
};

function reducer(s: StoreState, a: Action): StoreState {
  switch (a.type) {
    case "STEP": {
      const next = step(s.world, s.policy);
      return { ...s, world: next, history: [...s.history.slice(-99), next] };
    }
    case "STEPS": {
      let cur = s.world;
      const hist = [...s.history];
      for (let i = 0; i < a.n; i++) {
        cur = step(cur, s.policy);
        hist.push(cur);
      }
      return { ...s, world: cur, history: hist.slice(-100) };
    }
    case "RESET":
      return { ...INITIAL, decisions: s.decisions };
    case "SET_POLICY":
      return { ...s, policy: { ...s.policy, ...a.policy } };
    case "ADD_DECISION":
      return { ...s, decisions: [a.d, ...s.decisions] };
    case "REMOVE_DECISION":
      return { ...s, decisions: s.decisions.filter((d) => d.id !== a.id) };
    case "SET_NODE":
      return { ...s, selectedNode: a.id };
    case "SET_ARENA_PROMPT":
      return { ...s, arenaPrompt: a.text };
    default:
      return s;
  }
}

type Ctx = {
  state: StoreState;
  dispatch: React.Dispatch<Action>;
};

const StoreContext = createContext<Ctx | null>(null);

const STORAGE_KEY = "humanity-os.store";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, INITIAL, (init) => {
    if (typeof window === "undefined") return init;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return init;
      const parsed = JSON.parse(raw);
      return { ...init, ...parsed };
    } catch {
      return init;
    }
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          world: state.world,
          policy: state.policy,
          decisions: state.decisions,
          selectedNode: state.selectedNode,
          arenaPrompt: state.arenaPrompt,
          history: state.history.slice(-50),
        }),
      );
    } catch {
      /* ignore */
    }
  }, [state]);

  const value = useMemo(() => ({ state, dispatch }), [state]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Ctx {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore outside provider");
  return ctx;
}
