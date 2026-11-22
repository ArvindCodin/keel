import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Application, CredProgress, DsaProgress, Gap, JournalEntry, Review } from "./types";

type PlanState = {
  checks: Record<string, boolean>;
  gates: Record<string, "open" | "passed" | "failed">;
  dsa: Record<string, DsaProgress>;
  hours: Record<string, number>;
  gaps: Gap[];
  journal: JournalEntry[];
  reviews: Review[];
  apps: Application[];
  creds: Record<string, CredProgress>;
  /** Step id you chose to stand on. Null means "the first unfinished step". */
  pin: string | null;
  skipped: Record<string, boolean>;
  toggle: (id: string) => void;
  setPin: (id: string | null) => void;
  skip: (id: string) => void;
  mergeChecks: (patch: Record<string, boolean>) => void;
  setGate: (id: string, status: "open" | "passed" | "failed") => void;
  setHours: (iso: string, hours: number) => void;
  markSolved: (id: string, iso: string) => void;
  toggleHints: (id: string) => void;
  markRedo: (id: string, which: "redo2" | "redo7", iso: string) => void;
  clearSolved: (id: string) => void;
  addGap: (gap: Gap) => void;
  passGap: (id: string) => void;
  addJournal: (entry: JournalEntry) => void;
  addReview: (review: Review) => void;
  addApp: (row: Application) => void;
  setAppStatus: (id: string, status: string) => void;
  removeApp: (id: string) => void;
  setCred: (id: string, patch: Partial<CredProgress>) => void;
  replaceAll: (next: Partial<PlanState>) => void;
};

const emptyCred = (): CredProgress => ({ status: "queued", url: "", date: "" });

export const usePlan = create<PlanState>()(
  persist(
    (set) => ({
      checks: {},
      gates: {},
      dsa: {},
      hours: {},
      gaps: [],
      journal: [],
      reviews: [],
      apps: [],
      creds: {},
      pin: null,
      skipped: {},
      toggle: (id) =>
        set((s) => {
          const on = !s.checks[id];
          const skipped = { ...(s.skipped ?? {}) };
          if (on) delete skipped[id];
          return { checks: { ...s.checks, [id]: on }, skipped };
        }),
      setPin: (id) => set({ pin: id }),
      skip: (id) =>
        set((s) => {
          const skipped = { ...(s.skipped ?? {}) };
          if (skipped[id]) delete skipped[id];
          else skipped[id] = true;
          const checks = { ...s.checks };
          if (skipped[id]) delete checks[id];
          return { skipped, checks };
        }),
      mergeChecks: (patch) => set((s) => ({ checks: { ...s.checks, ...patch } })),
      setGate: (id, status) => set((s) => ({ gates: { ...s.gates, [id]: status } })),
      setHours: (iso, hours) =>
        set((s) => ({ hours: { ...s.hours, [iso]: Math.max(0, Math.min(14, hours)) } })),
      markSolved: (id, iso) =>
        set((s) => ({
          dsa: {
            ...s.dsa,
            [id]: { hints: s.dsa[id]?.hints ?? false, redo2: s.dsa[id]?.redo2, redo7: s.dsa[id]?.redo7, solvedOn: iso },
          },
        })),
      toggleHints: (id) =>
        set((s) => ({
          dsa: {
            ...s.dsa,
            [id]: { ...s.dsa[id], hints: !s.dsa[id]?.hints, solvedOn: s.dsa[id]?.solvedOn },
          },
        })),
      markRedo: (id, which, iso) =>
        set((s) => ({
          dsa: { ...s.dsa, [id]: { ...s.dsa[id], hints: s.dsa[id]?.hints ?? false, [which]: iso } },
        })),
      clearSolved: (id) =>
        set((s) => {
          const next = { ...s.dsa };
          delete next[id];
          return { dsa: next };
        }),
      addGap: (gap) => set((s) => ({ gaps: [gap, ...s.gaps] })),
      passGap: (id) =>
        set((s) => ({ gaps: s.gaps.map((g) => (g.id === id ? { ...g, passed: !g.passed } : g)) })),
      addJournal: (entry) => set((s) => ({ journal: [entry, ...s.journal].slice(0, 120) })),
      addReview: (review) => set((s) => ({ reviews: [review, ...s.reviews].slice(0, 60) })),
      addApp: (row) => set((s) => ({ apps: [row, ...s.apps] })),
      setAppStatus: (id, status) =>
        set((s) => ({ apps: s.apps.map((a) => (a.id === id ? { ...a, status } : a)) })),
      removeApp: (id) => set((s) => ({ apps: s.apps.filter((a) => a.id !== id) })),
      setCred: (id, patch) =>
        set((s) => ({ creds: { ...s.creds, [id]: { ...emptyCred(), ...s.creds[id], ...patch } } })),
      replaceAll: (next) => set(next),
    }),
    { name: "keel-plan-v1", skipHydration: true, version: 1, migrate: (persisted) => {
      const state = persisted as { geminiKey?: string };
      delete state.geminiKey;
      return state as PlanState;
    } },
  ),
);

export function newId() {
  return Math.random().toString(36).slice(2, 10);
}
