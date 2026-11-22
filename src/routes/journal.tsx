import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { format } from "date-fns";
import { Eyebrow, Field, Panel, inputClass } from "@/components/ui";
import { flatProblems } from "@/lib/plan/beside";
import { placeOf, stepOn } from "@/lib/plan/path";
import { newId, usePlan } from "@/lib/plan/store";
import { useNow } from "@/lib/plan/use-now";
import { writeLog } from "@/lib/plan/write-log";

export const Route = createFileRoute("/journal")({
  head: () => ({ meta: [{ title: "Log · Keel" }] }),
  component: JournalPage,
});

function JournalPage() {
  const now = useNow();
  const today = format(now, "yyyy-MM-dd");
  const checks = usePlan((s) => s.checks);
  const skipped = usePlan((s) => s.skipped ?? {});
  const pin = usePlan((s) => s.pin ?? null);
  const dsa = usePlan((s) => s.dsa);
  const journal = usePlan((s) => s.journal);
  const gaps = usePlan((s) => s.gaps);
  const reviews = usePlan((s) => s.reviews);
  const addJournal = usePlan((s) => s.addJournal);
  const addGap = usePlan((s) => s.addGap);
  const passGap = usePlan((s) => s.passGap);
  const addReview = usePlan((s) => s.addReview);
  const replaceAll = usePlan((s) => s.replaceAll);

  const [did, setDid] = useState("");
  const [stuck, setStuck] = useState("");
  const [tomorrow, setTomorrow] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [topic, setTopic] = useState("");
  const [failed, setFailed] = useState("");
  const [why, setWhy] = useState("");
  const [fix, setFix] = useState("");
  const [retest, setRetest] = useState("");

  return (
    <div className="grid gap-6">
      <header className="max-w-3xl">
        <Eyebrow>Five minutes</Eyebrow>
        <h1 className="mt-2 font-display text-4xl">Answer three things. The log writes itself.</h1>
        <p className="mt-3 text-muted">
          Say it in your own words. That, plus whatever you already ticked, becomes the log.
        </p>
      </header>

      <Panel className="p-4">
        <h2 className="font-display text-2xl">Today</h2>
        <form
          className="mt-3 grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            const scheduled = stepOn(today);
            const place = placeOf(today, checks, skipped, pin);
            const solved = flatProblems().filter((problem) => dsa[problem.id]?.solvedOn === today);
            const facts = [
              scheduled
                ? `Calendar step “${scheduled.title}” is ${checks[scheduled.id] ? "done" : skipped[scheduled.id] ? "skipped" : "still open"}.`
                : "",
              place && place.id !== scheduled?.id ? `Their place is “${place.title}”.` : "",
              solved.length
                ? `DSA marked solved today: ${solved.map((problem) => problem.name).join(", ")}.`
                : "No DSA problem marked solved today.",
            ]
              .filter(Boolean)
              .join(" ");
            if (!did.trim() && !stuck.trim() && !tomorrow.trim() && solved.length === 0 && !checks[scheduled?.id ?? ""]) {
              setError("Say one thing, or tick the day first.");
              return;
            }
            setBusy(true);
            setError("");
            void writeLog({ data: { did, stuck, next: tomorrow, facts } })
              .then((res) => {
                if (!res.ok) {
                  setError(res.error);
                  return;
                }
                addJournal({
                  id: newId(),
                  date: today,
                  did: res.line,
                  stuck: stuck.trim(),
                  tomorrow: tomorrow.trim(),
                  written: res.note,
                });
                setDid("");
                setStuck("");
                setTomorrow("");
              })
              .catch(() => setError("Could not write that."))
              .finally(() => setBusy(false));
          }}
        >
          {ready ? (
            <>
              <Field label="What did you actually do?">
                <textarea className={inputClass} rows={2} maxLength={400} value={did} onChange={(e) => setDid(e.target.value)} placeholder="Lecture 0, or I skipped" />
              </Field>
              <Field label="What stuck, or what did you skip?">
                <textarea className={inputClass} rows={2} maxLength={400} value={stuck} onChange={(e) => setStuck(e.target.value)} placeholder="Loops, or nothing" />
              </Field>
              <Field label="Tomorrow, if you know">
                <textarea className={inputClass} rows={2} maxLength={400} value={tomorrow} onChange={(e) => setTomorrow(e.target.value)} placeholder="Install, or leave it blank" />
              </Field>
            </>
          ) : (
            <div className="h-40 rounded-md border border-line" />
          )}
          {error ? <p className="text-sm text-accent">{error}</p> : null}
          <button type="submit" disabled={busy} className="min-h-11 rounded-md bg-primary px-3 text-sm text-primary-fg disabled:opacity-40 sm:w-fit">
            {busy ? "Writing" : "Write the log"}
          </button>
        </form>
        <ul className="mt-4 divide-y divide-line">
          {journal.length === 0 ? <li className="py-3 text-sm text-muted">Nothing written yet.</li> : null}
          {journal.map((entry) => (
            <li key={entry.id} className="py-3 text-sm">
              <p className="tabular-nums text-muted">{entry.date}</p>
              <p>{entry.did}</p>
              {entry.written ? <p className="mt-1 leading-relaxed text-muted">{entry.written}</p> : null}
              {!entry.written && entry.stuck ? <p className="text-muted">{entry.stuck}</p> : null}
              {!entry.written && entry.tomorrow ? <p>Next: {entry.tomorrow}</p> : null}
            </li>
          ))}
        </ul>
      </Panel>

      <details className="rounded-lg border border-line">
        <summary className="min-h-11 px-4 py-3 text-sm text-muted">A gap or a Sunday review, if you want one</summary>
        <div className="grid gap-6 px-4 pb-4">

      <Panel className="p-4">
        <h2 className="font-display text-2xl">Gap register</h2>
        <form
          className="mt-3 grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!topic.trim() || !failed.trim()) return;
            addGap({
              id: newId(),
              date: today,
              topic: topic.trim(),
              failed: failed.trim(),
              why: why.trim(),
              fix: fix.trim(),
              retest: retest,
              passed: false,
            });
            setTopic("");
            setFailed("");
            setWhy("");
            setFix("");
            setRetest("");
          }}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Topic">
              <input className={inputClass} value={topic} onChange={(e) => setTopic(e.target.value)} required />
            </Field>
            <Field label="Retest by">
              <input className={inputClass} type="date" value={retest} onChange={(e) => setRetest(e.target.value)} />
            </Field>
          </div>
          <Field label="What failed">
            <input className={inputClass} value={failed} onChange={(e) => setFailed(e.target.value)} required />
          </Field>
          <Field label="Why, in your diagnosis">
            <input className={inputClass} value={why} onChange={(e) => setWhy(e.target.value)} />
          </Field>
          <Field label="Fix you did">
            <input className={inputClass} value={fix} onChange={(e) => setFix(e.target.value)} />
          </Field>
          <button type="submit" className="min-h-11 rounded-md bg-primary px-3 text-sm text-primary-fg sm:w-fit">
            Open a gap
          </button>
        </form>
        <ul className="mt-4 divide-y divide-line">
          {gaps.length === 0 ? <li className="py-3 text-sm text-muted">No open gaps. That will change, and that is the point.</li> : null}
          {gaps.map((gap) => (
            <li key={gap.id} className="py-3 text-sm">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p>
                  <span className="tabular-nums text-muted">{gap.date}</span> · {gap.topic}
                </p>
                <button type="button" className="min-h-11 rounded-md border border-line px-3" onClick={() => passGap(gap.id)}>
                  {gap.passed ? "Passed from blank" : "Mark passed from blank"}
                </button>
              </div>
              <p className={gap.passed ? "text-muted" : ""}>{gap.failed}</p>
              {gap.why ? <p className="text-muted">Why: {gap.why}</p> : null}
              {gap.fix ? <p className="text-muted">Fix: {gap.fix}</p> : null}
              {gap.retest ? <p className="tabular-nums text-muted">Retest by {gap.retest}</p> : null}
            </li>
          ))}
        </ul>
      </Panel>

      <Weekly reviews={reviews} onAdd={addReview} today={today} />
        </div>
      </details>

      <Panel className="p-4">
        <h2 className="font-display text-2xl">Backup</h2>
        <p className="mt-2 text-sm text-muted">
          Progress is stored only on this device. Download it, and keep the file. Import replaces what is in this
          browser.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className="min-h-11 rounded-md bg-primary px-3 text-sm text-primary-fg"
            onClick={() => {
              const raw = localStorage.getItem("keel-plan-v1") ?? "{}";
              const parsed = JSON.parse(raw) as { state?: { geminiKey?: string } };
              if (parsed.state) delete parsed.state.geminiKey;
              const blob = new Blob([JSON.stringify(parsed)], { type: "application/json" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = "keel-progress.json";
              a.click();
              URL.revokeObjectURL(url);
            }}
          >
            Export
          </button>
          <label className="inline-flex min-h-11 cursor-pointer items-center rounded-md border border-line px-3 text-sm">
            Import
            <input
              type="file"
              accept="application/json"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                  try {
                    const parsed = JSON.parse(String(reader.result)) as { state?: Record<string, unknown> };
                    if (!parsed.state) return;
                    localStorage.setItem("keel-plan-v1", JSON.stringify(parsed));
                    replaceAll(parsed.state as never);
                  } catch {
                    /* ignore bad files */
                  }
                };
                reader.readAsText(file);
              }}
            />
          </label>
        </div>
      </Panel>
    </div>
  );
}

function Weekly({
  reviews,
  onAdd,
  today,
}: {
  reviews: { id: string; week: string; planned: string; done: string; moved: string; canDo: string; cut: string; explain: boolean }[];
  onAdd: (r: {
    id: string;
    week: string;
    planned: string;
    done: string;
    moved: string;
    opened: string;
    closed: string;
    canDo: string;
    cut: string;
    explain: boolean;
  }) => void;
  today: string;
}) {
  const [planned, setPlanned] = useState("");
  const [done, setDone] = useState("");
  const [moved, setMoved] = useState("");
  const [canDo, setCanDo] = useState("");
  const [cut, setCut] = useState("");
  const [explain, setExplain] = useState(false);

  return (
    <Panel className="p-4">
      <h2 className="font-display text-2xl">Sunday review</h2>
      <p className="mt-1 text-sm text-muted">Forty-five minutes. Evening stays off.</p>
      <form
        className="mt-3 grid gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          onAdd({
            id: newId(),
            week: today,
            planned,
            done,
            moved,
            opened: "",
            closed: "",
            canDo,
            cut,
            explain,
          });
          setPlanned("");
          setDone("");
          setMoved("");
          setCanDo("");
          setCut("");
          setExplain(false);
        }}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Hours planned">
            <input className={inputClass} value={planned} onChange={(e) => setPlanned(e.target.value)} />
          </Field>
          <Field label="Hours done">
            <input className={inputClass} value={done} onChange={(e) => setDone(e.target.value)} />
          </Field>
        </div>
        <Field label="What moved">
          <input className={inputClass} value={moved} onChange={(e) => setMoved(e.target.value)} />
        </Field>
        <Field label="One thing you can do now that you could not last week">
          <input className={inputClass} value={canDo} onChange={(e) => setCanDo(e.target.value)} />
        </Field>
        <Field label="Cut or add, using the cut ladder">
          <input className={inputClass} value={cut} onChange={(e) => setCut(e.target.value)} />
        </Field>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" checked={explain} onChange={(e) => setExplain(e.target.checked)} />
          Explain-it done: a 3-minute recording or 150 words
        </label>
        <button type="submit" className="min-h-11 rounded-md bg-primary px-3 text-sm text-primary-fg sm:w-fit">
          Save the week
        </button>
      </form>
      <ul className="mt-4 divide-y divide-line">
        {reviews.map((r) => (
          <li key={r.id} className="py-3 text-sm">
            <p className="tabular-nums text-muted">{r.week}</p>
            <p>
              {r.done || "—"} h done of {r.planned || "—"} planned.
            </p>
            {r.canDo ? <p>{r.canDo}</p> : null}
            {r.explain ? <p className="text-muted">Explain-it done.</p> : null}
          </li>
        ))}
      </ul>
    </Panel>
  );
}
