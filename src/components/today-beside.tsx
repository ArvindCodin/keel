import { Link } from "@tanstack/react-router";
import { format } from "date-fns";
import { dsaPlate, neetCodeUrl, projectPlate } from "@/lib/plan/beside";
import { usePlan } from "@/lib/plan/store";

export function TodayBeside({ now, card }: { now: Date; card: string }) {
  const clock = format(now, "yyyy-MM-dd");
  const dsa = usePlan((s) => s.dsa);
  const checks = usePlan((s) => s.checks);
  const markSolved = usePlan((s) => s.markSolved);
  const markRedo = usePlan((s) => s.markRedo);
  const toggle = usePlan((s) => s.toggle);
  const study = dsaPlate(card, dsa);
  const build = projectPlate(card, checks);

  return (
    <section className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2" aria-label="Beside the course">
      <div className="bg-bg p-6">
        <p className="text-sm text-muted">DSA · NeetCode</p>
        {study.kind === "problem" || study.kind === "redo" ? (
          <>
            <p className="mt-3 text-base font-medium">{study.problem.name}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {study.problem.pattern}. {study.note}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                className="inline-flex min-h-11 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-fg"
                onClick={() => {
                  if (study.kind === "redo") markRedo(study.problem.id, study.which, clock);
                  else markSolved(study.problem.id, clock);
                }}
              >
                {study.kind === "redo" ? "Redone" : "Solved"}
              </button>
              <a
                href={neetCodeUrl(study.problem.slug)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center px-2 text-sm text-muted"
              >
                Open on NeetCode
              </a>
            </div>
          </>
        ) : (
          <p className="mt-3 text-sm leading-relaxed text-muted">{study.text}</p>
        )}
        <p className="mt-4 text-sm text-muted">
          <Link to="/dsa" className="underline decoration-line underline-offset-4">
            The whole list
          </Link>
        </p>
      </div>
      <div className="bg-bg p-6">
        <p className="text-sm text-muted">Project</p>
        {build.kind === "item" ? (
          <>
            <p className="mt-3 text-base font-medium">
              {build.code} · {build.title}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted">{build.why}</p>
            <p className="mt-3 text-sm font-medium">{build.item}</p>
            {build.detail ? <p className="mt-2 text-sm leading-relaxed text-muted">{build.detail}</p> : null}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                className="inline-flex min-h-11 items-center rounded-md border border-line px-4 text-sm"
                onClick={() => toggle(build.itemId)}
              >
                Done
              </button>
              <span className="text-sm tabular-nums text-muted">
                {build.total - build.left} / {build.total}
              </span>
            </div>
          </>
        ) : build.kind === "clear" ? (
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {build.code} · {build.title} is ticked. Keep building it. The list is not the project.
          </p>
        ) : (
          <p className="mt-3 text-sm leading-relaxed text-muted">{build.text}</p>
        )}
        <p className="mt-4 text-sm text-muted">
          <Link to="/projects" className="underline decoration-line underline-offset-4">
            All projects
          </Link>
        </p>
      </div>
    </section>
  );
}
