import { createFileRoute, Link } from "@tanstack/react-router";
import { addDays, format } from "date-fns";
import { dailyCap, daysUntil, weekDays, weekTarget } from "@/lib/plan/calendar";
import { gates } from "@/lib/plan/gates";
import { useNow } from "@/lib/plan/use-now";
import { usePlan } from "@/lib/plan/store";
import { TodayPace } from "@/components/today-pace";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Today · Keel" }] }),
  component: Today,
});

function Today() {
  const now = useNow();
  const anchor = now.getDay() === 0 ? addDays(now, 1) : now;
  const days = weekDays(anchor);
  const hours = usePlan((s) => s.hours);
  const setHours = usePlan((s) => s.setHours);
  const gateState = usePlan((s) => s.gates);
  const logged = days.reduce((n, d) => n + (hours[format(d, "yyyy-MM-dd")] ?? 0), 0);
  const target = weekTarget(anchor);
  const next = gates.find((g) => gateState[g.id] !== "passed");
  const todayIso = format(now, "yyyy-MM-dd");

  return (
    <div className="grid min-w-0 gap-14 *:min-w-0">
      <TodayPace now={now} />

      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-t border-line pt-6">
        <div>
          <p className="text-sm text-muted">
            This week <span className="tabular-nums text-ink">{logged}</span>
            <span className="tabular-nums"> / {target}h</span>
          </p>
          <div className="mt-3 flex gap-1">
            {days.map((d) => {
              const iso = format(d, "yyyy-MM-dd");
              const n = hours[iso] ?? 0;
              const isToday = iso === todayIso;
              return (
                <button
                  key={iso}
                  type="button"
                  className={`grid h-11 w-9 place-items-center rounded-md text-sm tabular-nums ${
                    isToday ? "bg-soft text-ink" : "text-muted"
                  }`}
                  onClick={() => setHours(iso, n >= dailyCap(d) ? 0 : n + 1)}
                  aria-label={`${format(d, "d MMM")} hours, ${n}. Tap to add one.`}
                >
                  {n || format(d, "EEEEE")}
                </button>
              );
            })}
          </div>
        </div>
        {next ? (
          <Link to="/gates" className="pb-1 text-sm text-muted">
            <span className="text-ink">
              {next.code} · {next.title}
            </span>
            <span className="mt-0.5 block tabular-nums">
              {next.by.match(/\d{4}/)
                ? daysUntil(now, gateDate(next.by)) >= 0
                  ? `${daysUntil(now, gateDate(next.by))} days`
                  : "Date passed"
                : next.by}
            </span>
          </Link>
        ) : null}
      </div>
    </div>
  );
}

function gateDate(by: string) {
  const map: Record<string, string> = {
    "20 Dec 2026": "2026-12-20",
    "10 Jan 2027": "2027-01-10",
    "17 May 2027": "2027-05-17",
    "4 Jul 2027": "2027-07-04",
    "5 Sep 2027": "2027-09-05",
    "14 Nov 2027": "2027-11-14",
    "2 Jan 2028": "2028-01-02",
    "23 Jan 2028": "2028-01-23",
    "Mar 2028": "2028-03-31",
  };
  return map[by] ?? "2028-03-31";
}
