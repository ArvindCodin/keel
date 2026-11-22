import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { format, parseISO } from "date-fns";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  doneCount,
  holesBefore,
  paceOf,
  placeOf,
  rankSteps,
  steps,
  stepsFor,
  trackById,
  tracks,
  weeksOf,
  type PathStep,
} from "@/lib/plan/path";
import { askPlace } from "@/lib/plan/place-me";
import { TodayBeside } from "@/components/today-beside";
import { usePlan } from "@/lib/plan/store";

const railLabel: Record<string, string> = {
  cs50p: "CS50P",
  "hr-sql-int": "SQL",
  "hr-rest": "REST",
  "hr-intern": "Intern",
  "hr-js": "JS",
  "hr-fe": "React",
  anthropic: "RAG",
  "hr-swe": "SWE",
};

function paceCopy(state: "done" | "on" | "ahead" | "behind", days: number) {
  if (state === "done") return "Nothing left on the line.";
  if (state === "on") return "On the calendar.";
  if (state === "ahead") return `${days} day${days === 1 ? "" : "s"} ahead of the calendar.`;
  return `The calendar is ${days} day${days === 1 ? "" : "s"} ahead. This day is still open.`;
}

function kindWord(kind: PathStep["kind"]) {
  if (kind === "exam") return "Exam";
  if (kind === "gate") return "Gate";
  if (kind === "rest") return "Off";
  return null;
}

export function TodayPace({ now }: { now: Date }) {
  const iso = format(now, "yyyy-MM-dd");
  const checks = usePlan((s) => s.checks);
  const skipped = usePlan((s) => s.skipped ?? {});
  const pin = usePlan((s) => s.pin ?? null);
  const creds = usePlan((s) => s.creds);
  const toggle = usePlan((s) => s.toggle);
  const setPin = usePlan((s) => s.setPin);
  const skip = usePlan((s) => s.skip);
  const mergeChecks = usePlan((s) => s.mergeChecks);
  const setCred = usePlan((s) => s.setCred);

  const place = placeOf(iso, checks, skipped, pin);
  const pace = paceOf(place, iso);
  const holes = holesBefore(place, iso, checks, skipped);
  const pinnedHere = Boolean(place && pin && pin === place.id);

  const [look, setLook] = useState<string | null>(null);
  const [weekLook, setWeekLook] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [found, setFound] = useState<ReturnType<typeof rankSteps>>([]);
  const [asked, setAsked] = useState(false);
  const [aiNote, setAiNote] = useState("");
  const [aiError, setAiError] = useState("");
  const [busy, setBusy] = useState(false);
  const [finderReady, setFinderReady] = useState(false);
  useEffect(() => setFinderReady(true), []);

  const focusId = look ?? (place && place.credId !== "eve" ? place.credId : "cs50p");
  const focus = trackById(focusId) ?? tracks[0];
  const weeks = weeksOf(focus.id);
  const placeWeek = place ? weeks.find((w) => w.steps.some((s) => s.id === place.id))?.index : undefined;
  const open = weeks.find((w) => w.index === (weekLook ?? placeWeek ?? 1)) ?? weeks[0];
  const counts = doneCount(focus.id, checks);
  const placeRows = place ? stepsFor(place.credId) : [];
  const placeIndex = place ? placeRows.findIndex((s) => s.id === place.id) + 1 : 0;
  const placeTotal = placeRows.length;
  const placeDone = place ? doneCount(place.credId, checks).done : 0;
  const placePct = placeTotal ? Math.round((placeDone / placeTotal) * 100) : 0;
  const onChain = Boolean(place && place.credId !== "eve");

  function advancePin(from: PathStep) {
    if (pin !== from.id) return;
    const at = steps.findIndex((s) => s.id === from.id);
    const next = steps.slice(at + 1).find((s) => s.id !== from.id && !checks[s.id] && !skipped[s.id]);
    setPin(next?.id ?? null);
  }

  function markBefore(step: PathStep) {
    const patch: Record<string, boolean> = {};
    for (const row of steps) {
      if (row.id === step.id) break;
      patch[row.id] = true;
    }
    mergeChecks(patch);
    setPin(step.id);
    setLook(null);
    setWeekLook(null);
  }

  function shiftWeek(delta: number) {
    const current = open?.index ?? 1;
    const next = Math.min(weeks.length, Math.max(1, current + delta));
    setWeekLook(next);
  }

  return (
    <div className="grid min-w-0 gap-14 *:min-w-0">
      <article className="rounded-xl border border-line bg-surface p-6">
        <div className="flex items-baseline justify-between gap-4">
          <p className="text-sm text-muted">{format(now, "EEEE d MMMM")}</p>
          {onChain ? (
            <p className="text-sm tabular-nums text-muted">
              {placeIndex} / {placeTotal}
            </p>
          ) : (
            <p className="text-sm text-muted">Tonight</p>
          )}
        </div>

        <p className="mt-10 text-sm text-ink">
          {place?.credId === "eve" ? "Before CS50P" : place ? (trackById(place.credId)?.name ?? "") : "Done"}
          {place && kindWord(place.kind) ? <span className="text-muted"> · {kindWord(place.kind)}</span> : null}
        </p>
        <h1 key={place?.id ?? "clear"} className="keel-title keel-rise mt-3 max-w-xl text-5xl text-ink sm:text-6xl">
          {place ? place.title : "The line is clear"}
        </h1>
        {place ? <p className="mt-5 max-w-md text-base leading-relaxed text-muted">{place.detail}</p> : null}
        {place && pace.state !== "on" ? (
          <p className="mt-3 text-sm text-muted">
            {paceCopy(pace.state, pace.days)}
            {pinnedHere ? " Earlier days stay open." : ""}
          </p>
        ) : pinnedHere ? (
          <p className="mt-3 text-sm text-muted">Earlier days stay open.</p>
        ) : null}

        {onChain ? (
          <div className="mt-10" aria-hidden>
            <div className="h-px w-full bg-line">
              <div className="h-px bg-primary" style={{ width: `${placePct}%` }} />
            </div>
          </div>
        ) : (
          <div className="mt-10 h-px w-full bg-line" aria-hidden />
        )}

        {place ? (
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="inline-flex min-h-12 items-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-fg transition-opacity duration-150 hover:opacity-90"
              onClick={() => {
                const done = Boolean(checks[place.id]);
                toggle(place.id);
                if (!done) advancePin(place);
              }}
            >
              <Check className="size-4" aria-hidden />
              {checks[place.id] ? "Undo" : "Done"}
            </button>
            <button
              type="button"
              className="inline-flex min-h-12 items-center rounded-md px-3 text-sm text-muted"
              onClick={() => {
                skip(place.id);
                advancePin(place);
              }}
            >
              {skipped[place.id] ? "Unskip" : "Skip"}
            </button>
            {pin ? (
              <button type="button" className="inline-flex min-h-12 items-center px-2 text-sm text-muted" onClick={() => setPin(null)}>
                First open day
              </button>
            ) : null}
          </div>
        ) : null}
        {place && place.kind === "exam" && place.credId !== "eve" ? (
          <button
            type="button"
            className="mt-4 w-fit text-left text-sm text-muted underline decoration-line underline-offset-4"
            onClick={() => setCred(place.credId, { status: creds[place.credId]?.status === "earned" ? "ready" : "earned", date: iso })}
          >
            {creds[place.credId]?.status === "earned" ? "Credential marked. Undo." : "Mark the credential earned"}
          </button>
        ) : null}
      </article>

      <TodayBeside now={now} card={place?.date ?? iso} />

      {holes.length > 0 ? (
        <div>
          <p className="text-sm text-muted">Still open behind this</p>
          <ul className="mt-2 divide-y divide-line">
            {holes.slice(0, 3).map((step) => (
              <li key={step.id} className="flex items-center justify-between gap-3 py-2">
                <span className="text-sm">
                  <span className="mr-2 tabular-nums text-muted">{format(parseISO(step.date), "d MMM")}</span>
                  {step.title}
                </span>
                <button type="button" className="min-h-11 shrink-0 text-sm text-muted" onClick={() => toggle(step.id)}>
                  Tick
                </button>
              </li>
            ))}
          </ul>
          {holes.length > 3 ? <p className="mt-2 text-sm text-muted">{holes.length - 3} more behind.</p> : null}
        </div>
      ) : null}

      <nav aria-label="Certificates">
        <ol className="flex">
          {tracks.map((track) => {
            const count = doneCount(track.id, checks);
            const on = track.id === focus.id;
            const here = place?.credId === track.id;
            const filled = count.total > 0 && count.done === count.total;
            return (
              <li key={track.id} className="min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => {
                    setLook(track.id === focusId && look ? null : track.id);
                    setWeekLook(null);
                  }}
                  className="flex w-full min-h-11 flex-col items-center gap-2"
                  aria-label={track.name}
                  aria-current={here ? "step" : undefined}
                >
                  <span className="flex h-2.5 w-full items-center">
                    <span className={cn("h-px flex-1", on || filled ? "bg-primary" : "bg-line")} aria-hidden />
                    <span
                      className={cn(
                        "size-2.5 shrink-0 rounded-full border",
                        on || filled ? "border-primary bg-primary" : "border-line bg-bg",
                      )}
                      aria-hidden
                    />
                    <span className={cn("h-px flex-1", on || filled ? "bg-primary" : "bg-line")} aria-hidden />
                  </span>
                  <span className={cn("text-xs", on ? "text-ink" : "text-muted")}>{railLabel[track.id] ?? track.short}</span>
                </button>
              </li>
            );
          })}
        </ol>
        <p className="mt-4 text-sm text-muted">
          {focus.name}
          <span className="text-ink"> · {counts.done} of {counts.total}</span>
        </p>
        {focus.branches.length > 0 ? (
          <p className="mt-1 text-sm text-muted">{focus.branches.map((b) => b.name).join(" · ")}</p>
        ) : null}
      </nav>

      <section>
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            className="min-h-11 text-sm text-muted disabled:opacity-30"
            disabled={!open || open.index <= 1}
            onClick={() => shiftWeek(-1)}
          >
            Earlier
          </button>
          <p className="text-center text-sm text-ink">
            {focus.short}
            {open ? (
              <span className="text-muted">
                {" "}
                · {format(parseISO(open.start), "d MMM")}–{format(parseISO(open.end), "d MMM")}
              </span>
            ) : null}
          </p>
          <button
            type="button"
            className="min-h-11 text-sm text-muted disabled:opacity-30"
            disabled={!open || open.index >= weeks.length}
            onClick={() => shiftWeek(1)}
          >
            Later
          </button>
        </div>
        {look ? (
          <button
            type="button"
            className="mt-1 min-h-11 text-sm text-muted"
            onClick={() => {
              setLook(null);
              setWeekLook(null);
            }}
          >
            Back to this certificate
          </button>
        ) : null}
        {open ? (
          <ol className="mt-2">
            {open.steps.map((step) => {
              const mine = place?.id === step.id;
              const done = Boolean(checks[step.id]);
              const passed = Boolean(skipped[step.id]);
              return (
                <li key={step.id} className="border-t border-line">
                  <div className="grid grid-cols-[4.25rem_1fr] gap-3 py-3">
                    <span className={cn("pt-0.5 text-sm tabular-nums", mine ? "text-ink" : "text-muted")}>
                      {format(parseISO(step.date), "d MMM")}
                    </span>
                    <div className="min-w-0">
                      <p className={cn("text-sm leading-snug", done && "text-muted", mine && "text-ink")}>{step.title}</p>
                      <div className="mt-0.5 flex flex-wrap gap-x-4">
                        <button type="button" className="min-h-11 text-sm text-muted" onClick={() => toggle(step.id)}>
                          {done ? "Ticked" : "Tick"}
                        </button>
                        {!mine ? (
                          <button
                            type="button"
                            className="min-h-11 text-sm text-muted"
                            onClick={() => {
                              setPin(step.id);
                              setLook(null);
                              setWeekLook(null);
                            }}
                          >
                            This day
                          </button>
                        ) : null}
                        {passed ? <span className="self-center text-sm text-muted">Skipped</span> : null}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        ) : null}
      </section>

      <details className="group">
        <summary className="min-h-11 text-sm text-muted">I studied somewhere else</summary>
        <div className="mt-4 grid gap-3">
          {finderReady ? (
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={500}
              rows={3}
              placeholder="Lecture 2, or the SQL exam"
              className="w-full rounded-md border border-line bg-bg px-3 py-2 text-sm"
            />
          ) : (
            <div className="h-24 rounded-md border border-line" />
          )}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="inline-flex min-h-11 items-center rounded-md bg-primary px-4 text-sm text-primary-fg"
              onClick={() => {
                setFound(rankSteps(note));
                setAsked(true);
                setAiNote("");
                setAiError("");
              }}
            >
              Find
            </button>
            <button
              type="button"
              disabled={busy || note.trim().length < 3}
              className="inline-flex min-h-11 items-center rounded-md border border-line px-4 text-sm disabled:opacity-40"
              onClick={() => {
                setBusy(true);
                setAiError("");
                setAiNote("");
                void askPlace({ data: { note: note.trim() } })
                  .then((res) => {
                    if (!res.ok) {
                      setAiError(res.error);
                      setFound(rankSteps(note));
                      setAsked(true);
                      return;
                    }
                    const step = steps.find((s) => s.id === res.id);
                    setAiNote(res.because);
                    if (step) {
                      setPin(step.id);
                      setLook(null);
                      setWeekLook(null);
                    }
                  })
                  .catch(() => setAiError("Could not place that."))
                  .finally(() => setBusy(false));
              }}
            >
              {busy ? "Asking" : "Ask Gemini"}
            </button>
          </div>
          {aiNote ? <p className="text-sm">{aiNote}</p> : null}
          {aiError ? <p className="text-sm text-accent">{aiError}</p> : null}
          {asked && found.length === 0 ? <p className="text-sm text-muted">No day matched.</p> : null}
          <ul className="grid gap-3">
            {found.map((row) => (
              <li key={row.step.id} className="border-t border-line pt-3">
                <p className="text-sm">
                  <span className="text-muted">{format(parseISO(row.step.date), "d MMM")}</span> {row.step.title}
                </p>
                <div className="mt-1 flex flex-wrap gap-4">
                  <button
                    type="button"
                    className="min-h-11 text-sm text-muted"
                    onClick={() => {
                      setPin(row.step.id);
                      setLook(null);
                      setWeekLook(null);
                    }}
                  >
                    This is my place
                  </button>
                  <button type="button" className="min-h-11 text-sm text-muted" onClick={() => markBefore(row.step)}>
                    I finished everything before
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <p className="text-sm text-muted">
            <Link to="/plan" className="underline decoration-line underline-offset-4">
              Longer blocks
            </Link>
          </p>
        </div>
      </details>
    </div>
  );
}
