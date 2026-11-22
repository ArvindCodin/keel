import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { addDays, format, parseISO } from "date-fns";
import { dsaTargets, patterns, problemCount } from "@/lib/plan/dsa";
import { useNow } from "@/lib/plan/use-now";
import { usePlan } from "@/lib/plan/store";
import type { DsaProgress } from "@/lib/plan/types";
import { Eyebrow, Meter, Panel, Stamp } from "@/components/ui";

export const Route = createFileRoute("/dsa")({
  head: () => ({ meta: [{ title: "DSA · Keel" }] }),
  component: DsaPage,
});

function redoState(row: DsaProgress | undefined, today: string) {
  if (!row?.solvedOn) return null;
  const d2 = format(addDays(parseISO(row.solvedOn), 2), "yyyy-MM-dd");
  const d7 = format(addDays(parseISO(row.solvedOn), 7), "yyyy-MM-dd");
  if (!row.redo2 && today >= d2) return { which: "redo2" as const, label: "Blank re-solve, day 2" };
  if (!row.redo2) return { which: null, label: `Day-2 re-solve on ${d2}` };
  if (!row.redo7 && today >= d7) return { which: "redo7" as const, label: "Blank re-solve, day 7" };
  if (!row.redo7) return { which: null, label: `Day-7 re-solve on ${d7}` };
  return { which: null, label: "Both re-solves done" };
}

function DsaPage() {
  const now = useNow();
  const today = format(now, "yyyy-MM-dd");
  const dsa = usePlan((s) => s.dsa);
  const markSolved = usePlan((s) => s.markSolved);
  const toggleHints = usePlan((s) => s.toggleHints);
  const markRedo = usePlan((s) => s.markRedo);
  const clearSolved = usePlan((s) => s.clearSolved);
  const [q, setQ] = useState("");
  const [onlyDue, setOnlyDue] = useState(false);

  const total = problemCount();
  const solved = Object.values(dsa).filter((r) => r.solvedOn).length;
  const clean = Object.values(dsa).filter((r) => r.solvedOn && !r.hints).length;
  const nextTarget = dsaTargets.find((t) => solved < t.n) ?? dsaTargets[dsaTargets.length - 1];

  const due = useMemo(() => {
    const rows: { id: string; name: string; pattern: string; label: string; which: "redo2" | "redo7" }[] = [];
    for (const g of patterns) {
      for (const problem of g.problems) {
        const state = redoState(dsa[problem.id], today);
        if (state?.which) rows.push({ id: problem.id, name: problem.name, pattern: g.name, label: state.label, which: state.which });
      }
    }
    return rows;
  }, [dsa, today]);

  const query = q.trim().toLowerCase();

  return (
    <div className="grid gap-6">
      <header className="max-w-3xl">
        <Eyebrow>NeetCode 150, in Python</Eyebrow>
        <h1 className="mt-2 font-display text-4xl">Twenty-five minutes before a hint.</h1>
        <p className="mt-3 text-muted">
          Read it, restate it, two examples including an edge, brute force, then the better idea. Re-solve from a
          blank file after 2 days and after 7. The titles follow the common public list. If NeetCode swaps one,
          keep the pattern and swap the name. {total} problems are loaded.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel className="p-4 lg:col-span-2">
          <Meter value={solved} max={nextTarget.n} label={`Toward ${nextTarget.n} by ${nextTarget.label}`} />
          <p className="mt-3 text-sm text-muted">
            {solved} solved · {clean} without a hint · {due.length} re-solves due. The later target of 250 is
            bar-raise work past this list.
          </p>
        </Panel>
        <Panel className="p-4">
          <Eyebrow>Order</Eyebrow>
          <p className="mt-2 text-sm">
            Arrays through linked lists before summer. Trees in the summer. Graphs and 1-D DP in Sem 5. Advanced
            graphs and 2-D DP wait until after the core.
          </p>
        </Panel>
      </div>

      {due.length > 0 ? (
        <Panel>
          <div className="border-b border-line px-4 py-3">
            <h2 className="font-display text-2xl">Due from blank</h2>
          </div>
          <ul>
            {due.map((row) => (
              <li key={row.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2 last:border-0">
                <span>
                  <span className="block text-sm">{row.name}</span>
                  <span className="text-xs text-muted">{row.pattern}</span>
                </span>
                <button
                  type="button"
                  className="min-h-11 rounded-md bg-primary px-3 text-sm text-primary-fg"
                  onClick={() => markRedo(row.id, row.which, today)}
                >
                  {row.label}
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search a problem"
          className="min-h-11 flex-1 rounded-md border border-line bg-surface px-3 text-sm"
        />
        <button
          type="button"
          onClick={() => setOnlyDue((v) => !v)}
          className={`min-h-11 rounded-md border px-3 text-sm ${onlyDue ? "border-primary bg-primary text-primary-fg" : "border-line bg-surface"}`}
        >
          Unsolved only
        </button>
      </div>

      <div className="grid gap-3">
        {patterns.map((g) => {
          const items = g.problems.filter((problem) => {
            if (onlyDue && dsa[problem.id]?.solvedOn) return false;
            if (!query) return true;
            return problem.name.toLowerCase().includes(query) || g.name.toLowerCase().includes(query);
          });
          if (items.length === 0) return null;
          const gSolved = g.problems.filter((problem) => dsa[problem.id]?.solvedOn).length;
          return (
            <Panel key={g.id}>
              <details>
                <summary className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-3">
                  <span>
                    <span className="font-display text-2xl">{g.name}</span>
                    <span className="mt-1 block text-sm text-muted">
                      {g.when} · {g.hint}
                    </span>
                  </span>
                  <span className="tabular-nums text-sm text-muted">
                    {gSolved}/{g.problems.length}
                  </span>
                </summary>
                <ul className="border-t border-line">
                  {items.map((problem) => {
                    const row = dsa[problem.id];
                    const state = redoState(row, today);
                    return (
                      <li key={problem.id} className="grid gap-2 border-b border-line px-4 py-3 last:border-0 sm:grid-cols-[1fr_auto] sm:items-center">
                        <div>
                          <p className="text-sm">
                            {problem.name}{" "}
                            {problem.premium ? <Stamp tone="muted">Premium</Stamp> : null}
                          </p>
                          <p className="text-xs text-muted">
                            {row?.solvedOn ? `Solved ${row.solvedOn}${row.hints ? " · used a hint" : " · no hint"}` : "Not solved"}
                            {state ? ` · ${state.label}` : ""}
                          </p>
                          <a
                            className="text-xs text-primary"
                            href={`https://leetcode.com/problems/${problem.slug}/`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Open the problem
                          </a>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {row?.solvedOn ? (
                            <button type="button" className="min-h-11 rounded-md border border-line px-3 text-sm" onClick={() => clearSolved(problem.id)}>
                              Undo
                            </button>
                          ) : (
                            <button type="button" className="min-h-11 rounded-md bg-primary px-3 text-sm text-primary-fg" onClick={() => markSolved(problem.id, today)}>
                              Solved
                            </button>
                          )}
                          <button type="button" className="min-h-11 rounded-md border border-line px-3 text-sm" onClick={() => toggleHints(problem.id)}>
                            {row?.hints ? "Hint used" : "No hint"}
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </details>
            </Panel>
          );
        })}
      </div>
    </div>
  );
}
