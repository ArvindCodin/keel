import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { checkedOn, credentials, proofMap } from "@/lib/plan/credentials";
import { usePlan } from "@/lib/plan/store";
import type { CredVerdict } from "@/lib/plan/types";
import { Eyebrow, Field, Panel, Stamp, inputClass } from "@/components/ui";

export const Route = createFileRoute("/credentials")({
  head: () => ({ meta: [{ title: "Credentials · Keel" }] }),
  component: CredentialsPage,
});

const filters: { id: "earn" | "conditional" | "skip" | "all"; label: string }[] = [
  { id: "earn", label: "Sit these" },
  { id: "conditional", label: "Only if" },
  { id: "skip", label: "Leave these" },
  { id: "all", label: "All" },
];

function CredentialsPage() {
  const [filter, setFilter] = useState<(typeof filters)[number]["id"]>("earn");
  const creds = usePlan((s) => s.creds);
  const setCred = usePlan((s) => s.setCred);
  const shown = credentials.filter((c) => filter === "all" || c.verdict === filter);
  const earned = credentials.filter((c) => c.verdict !== "skip" && creds[c.id]?.status === "earned").length;

  return (
    <div className="grid gap-6">
      <header className="max-w-3xl">
        <Eyebrow>Checked {checkedOn}</Eyebrow>
        <h1 className="mt-2 font-display text-4xl">Earn the proof. Skip the costume.</h1>
        <p className="mt-3 text-muted">
          A credential is on this list only if a company or a university issues it, you can put a verifiable link
          on LinkedIn, the exam itself is free, and it tests a skill this plan already finishes. Brush-up badges,
          paid exams, duplicate courses, and the wrong stack are listed so you can see why they are out.
          Re-open the issuer page the week you sit. Catalogues move.
        </p>
        <p className="mt-2 text-sm tabular-nums text-muted">{earned} marked earned.</p>
      </header>

      <Panel className="overflow-x-auto">
        <table className="w-full min-w-[36rem] text-left text-sm">
          <caption className="px-4 py-3 text-left font-display text-2xl">Every track has a proof</caption>
          <thead>
            <tr className="border-y border-line text-muted">
              <th className="px-4 py-2 font-medium">Skill</th>
              <th className="px-4 py-2 font-medium">What you show</th>
            </tr>
          </thead>
          <tbody>
            {proofMap.map((row) => (
              <tr key={row.skill} className="border-b border-line last:border-0">
                <td className="px-4 py-2">{row.skill}</td>
                <td className="px-4 py-2 text-muted">{row.proof}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>

      <div className="flex gap-2 overflow-x-auto">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`min-h-11 shrink-0 rounded-md border px-3 text-sm ${
              filter === f.id ? "border-primary bg-primary text-primary-fg" : "border-line bg-surface"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4">
        {shown.map((c) => {
          const state = creds[c.id] ?? { status: "queued" as const, url: "", date: "" };
          return (
            <Panel key={c.id} className="p-4">
              <div className="flex flex-wrap items-center gap-2">
                <Stamp tone={toneFor(c.verdict)}>{labelFor(c.verdict)}</Stamp>
                <Stamp tone="muted">{c.kind}</Stamp>
                <Stamp tone="muted">{c.skill}</Stamp>
              </div>
              <h2 className="mt-2 font-display text-2xl">{c.name}</h2>
              <p className="text-sm text-muted">
                {c.issuer} · {c.phase}
              </p>
              <p className="mt-3 text-sm">{c.why}</p>
              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-muted">When</dt>
                  <dd>{c.when}</dd>
                </div>
                <div>
                  <dt className="text-muted">Time</dt>
                  <dd>{c.time}</dd>
                </div>
                <div>
                  <dt className="text-muted">Cost</dt>
                  <dd>{c.cost}</dd>
                </div>
                <div>
                  <dt className="text-muted">Proves</dt>
                  <dd>{c.proves}</dd>
                </div>
              </dl>
              <p className="mt-3 text-sm text-muted">Does not prove: {c.not}</p>
              {c.warning ? <p className="mt-2 text-sm text-accent">{c.warning}</p> : null}
              <a className="mt-3 inline-flex min-h-11 items-center text-sm text-primary" href={c.url} target="_blank" rel="noreferrer">
                {c.urlLabel}
              </a>
              {c.verdict !== "skip" ? (
                <div className="mt-4 grid gap-3 border-t border-line pt-4">
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        ["queued", "Not yet"],
                        ["ready", "Ready to sit"],
                        ["earned", "Earned"],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setCred(c.id, { status: id })}
                        className={`min-h-11 rounded-md border px-3 text-sm ${
                          state.status === id ? "border-primary bg-primary text-primary-fg" : "border-line"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Link to the credential">
                      <input
                        className={inputClass}
                        value={state.url}
                        placeholder="https://"
                        onChange={(e) => setCred(c.id, { url: e.target.value })}
                      />
                    </Field>
                    <Field label="Date earned">
                      <input
                        className={inputClass}
                        type="date"
                        value={state.date}
                        onChange={(e) => setCred(c.id, { date: e.target.value })}
                      />
                    </Field>
                  </div>
                </div>
              ) : null}
            </Panel>
          );
        })}
      </div>
    </div>
  );
}

function toneFor(v: CredVerdict): "primary" | "accent" | "muted" {
  if (v === "earn") return "primary";
  if (v === "conditional") return "accent";
  return "muted";
}

function labelFor(v: CredVerdict) {
  if (v === "earn") return "Earn";
  if (v === "conditional") return "Conditional";
  return "Skip";
}
