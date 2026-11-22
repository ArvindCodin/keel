import { createFileRoute } from "@tanstack/react-router";
import { blocks, cutLadder, neverCut, phases } from "@/lib/plan/blocks";
import { activeBlock, weekRhythm } from "@/lib/plan/calendar";
import { useNow } from "@/lib/plan/use-now";
import { usePlan } from "@/lib/plan/store";
import { CheckRow, Eyebrow, Panel, Stamp } from "@/components/ui";

export const Route = createFileRoute("/plan")({
  head: () => ({ meta: [{ title: "Plan · Keel" }] }),
  component: PlanPage,
});

function PlanPage() {
  const now = useNow();
  const current = activeBlock(now);
  const checks = usePlan((s) => s.checks);
  const rhythm = weekRhythm(current.phase);

  return (
    <div className="grid gap-8">
      <header className="max-w-3xl">
        <Eyebrow>23 Nov 2026 – 23 Jan 2028</Eyebrow>
        <h1 className="mt-2 font-display text-4xl">One primary track. DSA beside it. Nothing else.</h1>
        <p className="mt-3 text-muted">
          About 22 hours in term, 30 in a break, 12 in CAE weeks, 8 in end-sem weeks.
          Thirty-five is a ceiling, not a target. If you miss two weeks in a row, re-date. Do not quit.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {rhythm.map((r) => (
          <Panel key={r.d} className="p-4">
            <p className="text-sm text-muted">{r.d}</p>
            <p className="font-display text-2xl">{r.h}</p>
            <p className="text-sm text-muted">{r.note}</p>
          </Panel>
        ))}
      </div>

      <div className="grid gap-3">
        {phases
          .filter((p) => p.id !== "eve")
          .map((p) => (
            <div key={p.id} className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line py-2">
              <div>
                <p className="font-display text-xl">{p.name}</p>
                <p className="text-sm text-muted">{p.focus}</p>
              </div>
              <p className="text-sm tabular-nums text-muted">{p.range}</p>
            </div>
          ))}
      </div>

      <div className="grid gap-4">
        {blocks
          .filter((b) => b.id !== "eve")
          .map((b) => {
            const done = b.tasks.filter((t) => checks[t.id]).length;
            const open = b.id === current.id;
            return (
              <Panel key={b.id} className={open ? "ring-1 ring-primary" : undefined}>
                <details open={open}>
                  <summary className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-3">
                    <span>
                      <span className="block text-xs uppercase tracking-widest text-muted">{b.kicker}</span>
                      <span className="font-display text-2xl">{b.title}</span>
                    </span>
                    <span className="flex items-center gap-2 text-sm text-muted">
                      {open ? <Stamp>Now</Stamp> : null}
                      <span className="tabular-nums">
                        {done}/{b.tasks.length}
                      </span>
                      <span>{b.hours}</span>
                    </span>
                  </summary>
                  <div className="border-t border-line px-4 py-3">
                    <p className="text-sm text-muted">{b.intent}</p>
                    <p className="mt-1 text-xs tabular-nums text-muted">
                      {b.start} → {b.end}
                    </p>
                  </div>
                  <div className="px-2 pb-2">
                    {b.tasks.map((t) => (
                      <CheckRow key={t.id} id={t.id} text={t.text} detail={t.detail} />
                    ))}
                  </div>
                </details>
              </Panel>
            );
          })}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel className="p-4">
          <Eyebrow>If you fall behind</Eyebrow>
          <h2 className="mt-1 font-display text-2xl">Cut in this order</h2>
          <ol className="mt-3 grid gap-2 text-sm">
            {cutLadder.map((c, i) => (
              <li key={c} className="flex gap-3">
                <span className="tabular-nums text-muted">{i + 1}</span>
                {c}
              </li>
            ))}
          </ol>
        </Panel>
        <Panel className="p-4">
          <Eyebrow>Never cut</Eyebrow>
          <h2 className="mt-1 font-display text-2xl">These stay</h2>
          <ul className="mt-3 grid gap-2 text-sm">
            {neverCut.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted">
            Marks first. If a semester dips, drop to the light week. An eligibility filter outlasts any project.
          </p>
        </Panel>
      </div>
    </div>
  );
}
