import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { skills } from "@/lib/plan/skills";
import { usePlan } from "@/lib/plan/store";
import { Eyebrow, Meter, Panel, Stamp } from "@/components/ui";
import { CheckRow } from "@/components/ui";

export const Route = createFileRoute("/skills")({
  head: () => ({ meta: [{ title: "Skills · Keel" }] }),
  component: SkillsPage,
});

function SkillsPage() {
  const checks = usePlan((s) => s.checks);
  const [q, setQ] = useState("");
  const [tier, setTier] = useState<"all" | "A" | "B">("all");
  const query = q.trim().toLowerCase();

  const groups = skills
    .filter((g) => tier === "all" || g.tier === tier)
    .map((g) => ({
      ...g,
      items: g.items.filter((i) => !query || i.text.toLowerCase().includes(query) || g.title.toLowerCase().includes(query)),
    }))
    .filter((g) => g.items.length > 0);

  const total = skills.reduce((n, g) => n + g.items.length, 0);
  const done = skills.reduce((n, g) => n + g.items.filter((i) => checks[i.id]).length, 0);

  return (
    <div className="grid gap-6">
      <header className="max-w-3xl">
        <Eyebrow>Can-do list</Eyebrow>
        <h1 className="mt-2 font-display text-4xl">Tick it only from a blank file.</h1>
        <p className="mt-3 text-muted">
          Tier A is mastery. Tier B is working level. A tick you cannot defend in an interview is a lie you will
          meet later. {done} of {total} ticked.
        </p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search a skill"
          className="min-h-11 flex-1 rounded-md border border-line bg-surface px-3 text-sm"
        />
        <div className="flex gap-2">
          {(["all", "A", "B"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTier(t)}
              className={`min-h-11 rounded-md border px-3 text-sm ${tier === t ? "border-primary bg-primary text-primary-fg" : "border-line bg-surface"}`}
            >
              {t === "all" ? "All" : `Tier ${t}`}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4">
        {groups.map((g) => {
          const gDone = g.items.filter((i) => checks[i.id]).length;
          return (
            <Panel key={g.id}>
              <div className="border-b border-line px-4 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-2xl">{g.title}</h2>
                  <Stamp tone={g.tier === "A" ? "primary" : "muted"}>Tier {g.tier}</Stamp>
                </div>
                <p className="mt-1 text-sm text-muted">{g.note}</p>
                <div className="mt-3 max-w-sm">
                  <Meter value={gDone} max={g.items.length} label="From blank" />
                </div>
              </div>
              <div className="px-2 py-2">
                {g.items.map((item) => (
                  <CheckRow key={item.id} id={item.id} text={item.text} />
                ))}
              </div>
            </Panel>
          );
        })}
      </div>
    </div>
  );
}
