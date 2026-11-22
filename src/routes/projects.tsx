import { createFileRoute } from "@tanstack/react-router";
import { portfolioRules, projects } from "@/lib/plan/projects";
import { usePlan } from "@/lib/plan/store";
import { CheckRow, Eyebrow, Panel } from "@/components/ui";

export const Route = createFileRoute("/projects")({
  head: () => ({ meta: [{ title: "Projects · Keel" }] }),
  component: ProjectsPage,
});

function ProjectsPage() {
  const checks = usePlan((s) => s.checks);
  return (
    <div className="grid gap-6">
      <header className="max-w-3xl">
        <Eyebrow>Fewer, deeper</Eyebrow>
        <h1 className="mt-2 font-display text-4xl">Two projects you can demo beat eight clones.</h1>
        <p className="mt-3 text-muted">
          You build from week one. A practice script does not get a design doc. P4 and P5 are the flagships.
          Keep dev-journal private.
        </p>
      </header>

      <Panel className="p-4">
        <h2 className="font-display text-2xl">Portfolio rules</h2>
        <ul className="mt-3 grid gap-2 text-sm">
          {portfolioRules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </Panel>

      <div className="grid gap-4">
        {projects.map((project) => {
          const done = project.items.filter((i) => checks[i.id]).length;
          return (
            <Panel key={project.id}>
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line px-4 py-3">
                <div>
                  <p className="text-xs uppercase tracking-widest text-muted">{project.code} · {project.when}</p>
                  <h2 className="font-display text-2xl">{project.title}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{project.why}</p>
                </div>
                <p className="tabular-nums text-sm text-muted">
                  {done}/{project.items.length}
                </p>
              </div>
              <div className="px-2 py-2">
                {project.items.map((item) => (
                  <CheckRow key={item.id} id={item.id} text={item.text} detail={item.detail} />
                ))}
              </div>
            </Panel>
          );
        })}
      </div>
    </div>
  );
}
