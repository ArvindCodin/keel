import { createFileRoute } from "@tanstack/react-router";
import { gates } from "@/lib/plan/gates";
import { usePlan } from "@/lib/plan/store";
import { cn } from "@/lib/cn";
import { CheckRow, Eyebrow, Panel, Stamp } from "@/components/ui";

export const Route = createFileRoute("/gates")({
  head: () => ({ meta: [{ title: "Gates · Keel" }] }),
  component: GatesPage,
});

function GatesPage() {
  const gateState = usePlan((s) => s.gates);
  const setGate = usePlan((s) => s.setGate);
  const checks = usePlan((s) => s.checks);
  const passed = gates.filter((g) => gateState[g.id] === "passed").length;

  return (
    <div className="grid gap-6">
      <header className="max-w-3xl">
        <Eyebrow>
          {passed} of {gates.length} marked passed
        </Eyebrow>
        <h1 className="mt-2 font-display text-4xl">A gate is a performance test.</h1>
        <p className="mt-3 text-muted">
          Docs are allowed. AI is not. Pass at 80% or better. A miss means two weeks of remediation and a retake.
          DSA and applications continue. This page does not grade you. Mark a gate only after you sit it.
        </p>
      </header>

      <div className="grid gap-4">
        {gates.map((g) => {
          const status = gateState[g.id] ?? "open";
          const done = g.items.filter((i) => checks[i.id]).length;
          return (
            <Panel key={g.id}>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-4 py-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-2xl">
                      {g.code} · {g.title}
                    </h2>
                    <Stamp tone={status === "passed" ? "primary" : status === "failed" ? "accent" : "muted"}>
                      {status === "open" ? "Not sat" : status === "passed" ? "Passed" : "Missed"}
                    </Stamp>
                  </div>
                  <p className="mt-1 text-sm text-muted">
                    {g.by} · {g.sitting}
                  </p>
                </div>
                <p className="tabular-nums text-sm text-muted">
                  {done}/{g.items.length} checked
                </p>
              </div>
              <p className="px-4 py-3 text-sm">{g.summary}</p>
              <div className="px-2">
                {g.items.map((item) => (
                  <CheckRow key={item.id} id={item.id} text={item.text} />
                ))}
              </div>
              <div className="flex flex-wrap gap-2 px-4 py-3">
                {(
                  [
                    ["passed", "I passed"],
                    ["failed", "I missed it"],
                    ["open", "Not yet"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setGate(g.id, id)}
                    className={cn(
                      "min-h-11 rounded-md border px-3 text-sm",
                      status === id
                        ? "border-primary bg-primary text-primary-fg"
                        : "border-line bg-bg text-ink",
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </Panel>
          );
        })}
      </div>
    </div>
  );
}
